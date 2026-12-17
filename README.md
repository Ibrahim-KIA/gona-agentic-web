# Gona Farm Desk: an agentic web for Nigerian farmers

Three small websites that follow the [Open Agentic Web](https://github.com/cognizant-ai-labs/agentic-web) specification. Each publishes its own agent network, and the farm desk's agents ask the other two sites' agents, after the visitor agrees, for what only those sites know.

| Site | What it does | Network |
| --- | --- | --- |
| **Gona Farm Desk** (`farm-desk/`) | Describe a crop problem; get the likely cause from a 34-entry crop guide, cheap and safe first steps, and whether today is a good day to spray (live forecast). Save cases to a farm notebook. | `gona_farm_desk`: front agent `gona_desk`, specialists `crop_doctor` and `weather_advisor`, two partner networks |
| **Tsiro Agro Inputs** (`agro-inputs/`, demo) | A made-up agro-dealer: stock, prices by product type (never brand), and reservations to collect and pay at the shop. | `tsiro_agro_inputs`: shares its stock reads with every site |
| **Gona Pest Watch** (`pest-watch/`, demo) | A made-up community board of pest reports, so neighbours see outbreaks early. | `gona_pest_watch`: shares its report reads with every site, and a report window with the farm desk only |

*Gona* means farm in Hausa; *tsiro* means sprout.

## How it fits together

```
Visitor on Gona Farm Desk
   └─ gona_desk (front agent)
        ├─ crop_doctor ── website_diagnose_crop_problem, website_get_problem_details  (crop guide)
        ├─ weather_advisor ── website_farm_weather  (Open-Meteo forecast)
        ├─ website_get_desk_state, website_save_to_notebook, website_remove_from_notebook
        ├─ tsiro_agro_inputs  (partner network, after a consent card)
        │     └─ tsiro_shop ── website_find_inputs, website_get_product, website_get_shop_state
        │                      (run in the shop's own origin through its action bridge)
        └─ gona_pest_watch  (partner network, after a consent card)
              └─ pest_watch ── website_reports_near, website_get_watch_state  (shared reads)
                             └─ website_submit_report  (opens the board's own window; the
                                visitor checks and confirms the report there)
```

- **Grounded.** Every fact comes from a site action: the crop guide (written from FAO, IITA, CABI Plantwise and Nigerian ADP extension material), the live forecast, or a partner's own data. The instructions forbid inventing causes, prices, stock or report counts.
- **Safe by design.** The agents never give chemical doses, mixing rates or brand names, always add protective-gear advice, and send anyone who may have been poisoned to medical help and 112. Reports never hold a name or phone number.
- **Visitor in control.** A reservation opens the shop's own confirmation dialog. A pest report sent from the farm desk opens the board's own window, so the farm desk's agent never sees the visitor's note. Each partner call needs the visitor's consent first.
- **Least sharing.** Each bridge shares only what the public page already shows; a visitor's notebook, reservations and own reports stay in their browser.
- **Bring your own model.** The browser runtime calls the visitor's chosen provider directly (hosted Otari by default, model `alibaba/qwen3.8-flash`). No server, no stored keys on our side.

## Run it on your computer

Needs Python 3 and a modern browser. From this folder:

```
python3 tools/build.py      # builds each network file and checks network, manifest and actions agree
python3 tools/serve.py      # Farm Desk on :8081, Agro Inputs on :8082, Pest Watch on :8083
```

Open http://localhost:8081/, open **AI model settings**, and connect a provider (Otari, OpenRouter, or a key). Try: *"My maize leaves have ragged holes and wet sawdust in the funnel. I farm near Zaria. What can I buy for it, and has anyone nearby reported it?"*

All three sites run on `localhost`, so a key saved on one port can be read by the others. Use a key with a low spending limit, then select **Delete setup** and close the tab when you are done. Hosted on separate domains, each site keeps its own key.

Tests (Node 22 or newer): `npm test` builds the sites and runs 29 tests. 14 check the business rules, actions, shared bridges and network files; 15 in each site's `tests/` run the real agentic-web runtime with a scripted model (no LLM call), including the front agent handing a case to the crop doctor, the shop's confirmation and decline, and the board's reports. All three networks also pass the agentic-web repository's own `build_network.mjs --check` and `check_partner.mjs`.

## Host it

The three sites are live on Vercel's free plan, one project each, all built from this repository:

- Farm desk: https://gona-farm-desk.vercel.app
- Agro-dealer (partner): https://tsiro-agro-inputs.vercel.app
- Pest watch (partner): https://gona-pest-watch.vercel.app

Each Vercel project runs the same build command with its own output folder (`dist/farm-desk`, `dist/agro-inputs`, `dist/pest-watch`):

```
python3 tools/build.py --dist dist \
  --farm https://gona-farm-desk.vercel.app \
  --agro https://tsiro-agro-inputs.vercel.app \
  --pest https://gona-pest-watch.vercel.app
```

`vercel.json` sends `Access-Control-Allow-Origin: *` on the public agent files and the sandbox worker's Content-Security-Policy, as the specification's hosting notes require. The build also writes a `_headers` file with the same rules for hosts that read it (Cloudflare Pages or Netlify). Nothing blocks framing of `bridge/`.

## Data and privacy

The assistant sends the visitor's messages, and the page data it reads, to the LLM provider the visitor picks. The farm notebook, shop reservations and pest reports are kept in the visitor's own browser. The shop and the board are demos with made-up data; no real goods are sold and no real sightings are shown.

## Files

Each site has `index.html`, `styles.css`, its page logic (`app.js` and `crops.js` / `shop.js` / `board.js`), `site-actions.js` (the page's actions), `site.js` (mounts the assistant), the network's `.hocon` source and built `.network.json`, `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/`, `bridge/` (the action bridge and what it shares; `pest-watch/bridge/report-window.js` is the shared write window) and `runtime/`, the unchanged browser runtime from the agentic-web repository (Apache 2.0, see `runtime/LICENSE.txt`). `tools/` holds the build and local server scripts (and the shared runtime test harness in `tools/site-tests/`), `test/` the project tests, and each site's `tests/` its runtime tests, using the stand-ins from the agentify-website skill.

## Licence

MIT for this project's own code (see `LICENSE`). The `runtime/` folders keep their Apache 2.0 licence.
