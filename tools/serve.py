#!/usr/bin/env python3
"""Serve the three sites on this computer, each on its own port, with the headers the
agentic web needs: CORS on the public agent files, and the sandbox worker's policy.

    python3 tools/serve.py
    # Gona Farm Desk     http://localhost:8081/
    # Tsiro Agro Inputs  http://localhost:8082/
    # Gona Pest Watch    http://localhost:8083/

All three are on localhost, so a key you save on one port can be read by the others.
Use a key with a low spending limit, and delete the saved setup when you are done.
"""
import functools, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITES = [("farm-desk", 8081), ("agro-inputs", 8082), ("pest-watch", 8083)]
PUBLIC = ("agent-manifest.json", ".network.json", "links.json", "agent-mcp.json", "nsdeploy.json", "nsdeploy-agent.json")


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path.endswith(PUBLIC) and "/bridge/" not in path:
            self.send_header("Access-Control-Allow-Origin", "*")
        if path.endswith("/runtime/sandbox-worker.js"):
            self.send_header("Content-Security-Policy", "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    for folder, port in SITES:
        server = ThreadingHTTPServer(("localhost", port), functools.partial(Handler, directory=str(ROOT / folder)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        print(f"{folder:12} http://localhost:{port}/")
    threading.Event().wait()


if __name__ == "__main__":
    main()
