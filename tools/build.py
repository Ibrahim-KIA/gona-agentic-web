#!/usr/bin/env python3
"""Build the three Gona agent websites.

    python3 tools/build.py                 # build in place, for local testing
    python3 tools/build.py --dist dist \
        --farm https://farm.example --agro https://agro.example --pest https://pest.example

For each site it turns the .hocon into <network>.network.json (adding a toolbox entry for
each website_* action, as the agentic web runtime expects), writes the bridge manifest,
agent-mcp.json and the two .well-known files, and checks that the network, the manifest
and the site's actions agree. With --dist it copies each site to dist/<site> with the
hosted addresses in place of the local ones, and adds a _headers file for static hosts.

It runs only this repository's own code. It does not run the official build_network.mjs.
"""
import argparse, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITES = {
    "farm": {"dir": "farm-desk", "network": "gona_farm_desk", "local": "http://localhost:8081"},
    "agro": {"dir": "agro-inputs", "network": "tsiro_agro_inputs", "local": "http://localhost:8082"},
    "pest": {"dir": "pest-watch", "network": "gona_pest_watch", "local": "http://localhost:8083"},
}
# The action bridge page, as the agentic-web repository ships it (unchanged).
ACTION_BRIDGE_HTML = (Path(__file__).resolve().parent / "action-bridge.html").read_text()
HEADERS = """/agent-manifest.json
  Access-Control-Allow-Origin: *
/{network}.network.json
  Access-Control-Allow-Origin: *
/links.json
  Access-Control-Allow-Origin: *
/agent-mcp.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy-agent.json
  Access-Control-Allow-Origin: *
/runtime/sandbox-worker.js
  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
"""


class BuildError(Exception):
    pass


def hocon_to_json(text):
    """Parse the browser runtime's HOCON subset this project uses: JSON plus # and //
    comments and triple-quoted strings. No includes, no substitutions."""
    out, i, n = [], 0, len(text)
    while i < n:
        if text.startswith('"""', i):
            end = text.index('"""', i + 3)
            out.append(json.dumps(text[i + 3:end]))
            i = end + 3
        elif text[i] == '"':
            j = i + 1
            while text[j] != '"':
                j += 2 if text[j] == "\\" else 1
            out.append(text[i:j + 1])
            i = j + 1
        elif text[i] == "#" or text.startswith("//", i):
            while i < n and text[i] != "\n":
                i += 1
        else:
            out.append(text[i])
            i += 1
    return json.loads("".join(out))


def action_names(site_dir):
    """Names registered by site-actions.js and the bridge, read from their source."""
    names = set()
    for f in [site_dir / "site-actions.js", *sorted((site_dir / "bridge").glob("*.js"))]:
        names |= set(re.findall(r'\bname: "([a-z_]+)"', f.read_text()))
    return names


def build_site(key, site, origins, template_partner_rules):
    d = ROOT / site["dir"]
    network = site["network"]
    raw = hocon_to_json((d / f"{network}.hocon").read_text())
    manifest = json.loads((d / "agent-manifest.json").read_text())
    errors = []
    strings = raw.get("commondefs", {}).get("replacement_strings", {})
    for k, v in strings.items():
        for other in strings:
            if "{" + other + "}" in v:
                errors.append(f"replacement string {k} uses {{{other}}}; the browser expands once")
    if "partner_rules" in strings:
        m = re.search(r"give its link from (website_[A-Za-z][\w-]*)\.", strings["partner_rules"])
        if not m or strings["partner_rules"] != template_partner_rules.replace("website_<read_action>", m.group(1)):
            errors.append("partner_rules differs from the official template text")
    agents = raw["tools"]
    agent_names = {a["name"] for a in agents}
    agent_tools = manifest["actions"]["agentTools"]
    defined = action_names(d)
    referenced = []
    for a in agents:
        if not a.get("llm_config", raw.get("llm_config", {})).get("model_name"):
            errors.append(f"{a['name']}: no model")
        for ph in re.findall(r"\{([a-z_]+)\}", a["instructions"]):
            if ph not in strings:
                errors.append(f"{a['name']}: placeholder {{{ph}}} is not defined")
        for t in a.get("tools", []):
            if t.startswith("website_"):
                referenced.append(t)
                if t[8:] not in agent_tools:
                    errors.append(f"{a['name']} lists {t}, but {t[8:]} is not in actions.agentTools")
                if t[8:] not in defined:
                    errors.append(f"{a['name']} lists {t}, but no action of that name is registered")
            elif t.startswith("http"):
                if t not in raw.get("link_labels", {}):
                    errors.append(f"{a['name']}: partner {t} has no link_labels entry")
                if t.rsplit("/", 1)[0] not in manifest["allowed_peers"]:
                    errors.append(f"{a['name']}: partner origin of {t} is not in allowed_peers")
            elif t not in agent_names:
                errors.append(f"{a['name']}: tool {t} is not defined")
        expanded = a["instructions"]
        for k, v in strings.items():
            expanded = expanded.replace("{" + k + "}", v)
        for t in set(re.findall(r"website_[a-z_]+", expanded)) - {"website_tools"}:
            if t[8:] not in agent_tools:
                errors.append(f"{a['name']}: instructions mention {t}, not in actions.agentTools")
            elif t not in a.get("tools", []):
                errors.append(f"{a['name']}: instructions mention {t}, but its tools do not list it")
        if len(expanded) > 5000:
            errors.append(f"{a['name']}: instructions are {len(expanded)} characters after expansion (budget 5000)")
    for name in agent_tools:
        if f"website_{name}" not in referenced:
            errors.append(f"agentTools lists {name}, but no agent lists website_{name}")
    if manifest["networks"][0]["name"] != network or manifest["networks"][0]["hocon"] != f"./{network}.network.json":
        errors.append("manifest network name or hocon path is wrong")
    if errors:
        raise BuildError(f"{site['dir']}:\n  " + "\n  ".join(errors))

    seen = []
    for t in referenced:
        if t not in seen:
            seen.append(t)
    built = dict(raw)
    built["tools"] = agents + [{"name": t, "toolbox": t} for t in seen]
    files = {
        f"{network}.network.json": json.dumps(built, indent=2, ensure_ascii=False) + "\n",
        "bridge/agent-manifest.json": json.dumps({"networks": [{"name": network}], "actions": {"version": 1, "module": "./bridge-actions.js"}}, indent=2) + "\n",
        "bridge/action-bridge.html": ACTION_BRIDGE_HTML,
        "agent-mcp.json": json.dumps(manifest["agent_mcp"], indent=2) + "\n",
        ".well-known/nsdeploy.json": json.dumps(manifest["linking"], indent=2) + "\n",
        ".well-known/nsdeploy-agent.json": json.dumps(manifest["agent_mcp"], indent=2) + "\n",
    }
    for rel, text in files.items():
        (d / rel).parent.mkdir(parents=True, exist_ok=True)
        (d / rel).write_text(text)
    if key != "farm":
        # The partner sites run the same unchanged runtime as the farm desk.
        shutil.rmtree(d / "runtime", ignore_errors=True)
        shutil.copytree(ROOT / "farm-desk" / "runtime", d / "runtime")
    print(f"built {site['dir']}: {network}.network.json with {len(agents)} agents and {len(seen)} site actions")


def make_dist(out, origins):
    out = Path(out).resolve()
    if out == ROOT or ROOT not in out.parents:
        raise BuildError("--dist must be a new folder inside the gonaweb folder, such as dist")
    shutil.rmtree(out, ignore_errors=True)
    swaps = [(SITES[k]["local"], origins[k]) for k in SITES]
    for key, site in SITES.items():
        dst = out / site["dir"]
        shutil.copytree(ROOT / site["dir"], dst, ignore=shutil.ignore_patterns("*.hocon", "tests", "node_modules"))
        for f in dst.rglob("*"):
            if f.is_file() and f.suffix in {".js", ".json", ".html"} and "runtime" not in f.relative_to(dst).parts:
                text = f.read_text()
                new = text
                for old, url in swaps:
                    new = new.replace(old, url)
                if new != text:
                    f.write_text(new)
        (dst / "_headers").write_text(HEADERS.format(network=site["network"]))
    print(f"wrote {out} with {', '.join(origins[k] for k in SITES)}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dist")
    for k in SITES:
        p.add_argument(f"--{k}", help=f"hosted https origin of {SITES[k]['dir']}, no trailing slash")
    a = p.parse_args()
    template = (ROOT / "tools" / "template_partner_rules.txt").read_text()
    try:
        for key, site in SITES.items():
            build_site(key, site, None, template)
        if a.dist:
            origins = {k: getattr(a, k) for k in SITES}
            for k, v in origins.items():
                if not v or not re.fullmatch(r"https://[a-z0-9.-]+(:\d+)?", v):
                    raise BuildError(f"--{k} must be an https origin such as https://{SITES[k]['dir']}.pages.dev")
            make_dist(a.dist, origins)
    except BuildError as e:
        print("build failed:", e, file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
