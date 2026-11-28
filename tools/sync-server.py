#!/usr/bin/env python3
"""Backup server for PPL Theory progress.

The app is a static page with no backend: progress lives in one browser on one
device, and a lost phone loses 450 cards of scheduling with it. This keeps a copy
on a machine you own.

It stores ONE DOCUMENT PER PROFILE, so two phones pushing at once cannot
overwrite each other, and it keeps every write as a numbered version rather than
replacing the last one. That is the difference between a backup and a mirror: if
a device pushes something corrupt, yesterday is still there.

    PPL_SYNC_TOKEN=$(python3 -c 'import secrets;print(secrets.token_urlsafe(32))')
    echo "$PPL_SYNC_TOKEN"                 # paste this into the app
    PPL_SYNC_TOKEN=$PPL_SYNC_TOKEN python3 tools/sync-server.py

Options (environment):
    PPL_SYNC_TOKEN   required; the shared secret the app sends
    PPL_SYNC_DIR     where to store (default ./ppl-sync-data)
    PPL_SYNC_ORIGIN  allowed browser origin (default https://baileykwhite1.github.io)
    PPL_SYNC_PORT    default 8799
    PPL_SYNC_HOST    default 127.0.0.1

READ THIS BEFORE EXPOSING IT
  - The app is served over HTTPS. A browser will NOT let an HTTPS page talk to a
    plain http:// address, so pointing the app at http://192.168.x.x silently
    fails. The server needs a real certificate. Easiest routes, neither of which
    opens a port on your router:
      Tailscale:          tailscale serve --bg 8799
      Cloudflare Tunnel:  cloudflared tunnel --url http://localhost:8799
    Both give you an https:// address to paste into the app.
  - Do not port-forward this to the open internet. It holds a single shared
    token and nothing else.
  - The token is compared in constant time, but this is a small personal service,
    not a hardened one. Treat the data as private, not as secret.
"""

import hmac
import json
import os
import re
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN = os.environ.get("PPL_SYNC_TOKEN", "")
ROOT = os.path.abspath(os.environ.get("PPL_SYNC_DIR", "ppl-sync-data"))
ORIGIN = os.environ.get("PPL_SYNC_ORIGIN", "https://baileykwhite1.github.io")
PORT = int(os.environ.get("PPL_SYNC_PORT", "8799"))
HOST = os.environ.get("PPL_SYNC_HOST", "127.0.0.1")

KEEP_VERSIONS = 40
MAX_BODY = 8 * 1024 * 1024           # a profile is a few hundred KB at most
SAFE_NAME = re.compile(r"^[A-Za-z0-9 ._-]{1,48}$")


def folder(name):
    return os.path.join(ROOT, name)


def versions(name):
    d = folder(name)
    if not os.path.isdir(d):
        return []
    return sorted(f for f in os.listdir(d) if re.fullmatch(r"\d+\.json", f))


def write_version(name, raw):
    d = folder(name)
    os.makedirs(d, exist_ok=True)
    path = os.path.join(d, "%d.json" % int(time.time() * 1000))
    tmp = path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(raw)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)            # a half-written file never becomes the latest
    old = versions(name)
    for f in old[:-KEEP_VERSIONS]:
        try:
            os.remove(os.path.join(d, f))
        except OSError:
            pass
    return path


class H(BaseHTTPRequestHandler):
    server_version = "ppl-sync"

    def log_message(self, fmt, *args):          # one tidy line, no client strings echoed
        print("%s %s -> %s" % (self.command, self.path.split("?")[0], args[1] if len(args) > 1 else ""))

    # ---- plumbing ----
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", ORIGIN)
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, PUT, OPTIONS")
        self.send_header("Access-Control-Max-Age", "86400")
        self.send_header("Vary", "Origin")

    def reply(self, code, obj=None):
        body = b"" if obj is None else json.dumps(obj).encode()
        self.send_response(code)
        self.cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if body and self.command != "HEAD":
            self.wfile.write(body)

    def authed(self):
        got = self.headers.get("Authorization", "")
        want = "Bearer " + TOKEN
        return bool(TOKEN) and hmac.compare_digest(got, want)

    def name_from_path(self):
        m = re.fullmatch(r"/p/([^/]+)", self.path)
        if not m:
            return None
        try:
            from urllib.parse import unquote
            name = unquote(m.group(1))
        except Exception:
            return None
        return name if SAFE_NAME.fullmatch(name) else None

    # ---- routes ----
    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        if self.path == "/health":
            return self.reply(200, {"ok": True, "app": "ppl-sync"})
        if not self.authed():
            return self.reply(401, {"error": "bad token"})

        if self.path == "/p":
            out = []
            if os.path.isdir(ROOT):
                for name in sorted(os.listdir(ROOT)):
                    vs = versions(name)
                    if not vs:
                        continue
                    newest = os.path.join(folder(name), vs[-1])
                    out.append({"name": name,
                                "updated": int(vs[-1][:-5]),
                                "versions": len(vs),
                                "bytes": os.path.getsize(newest)})
            return self.reply(200, {"profiles": out})

        name = self.name_from_path()
        if name is None:
            return self.reply(404, {"error": "no such path"})
        vs = versions(name)
        if not vs:
            return self.reply(404, {"error": "nothing stored for that profile"})
        with open(os.path.join(folder(name), vs[-1]), "rb") as f:
            raw = f.read()
        self.send_response(200)
        self.cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_PUT(self):
        if not self.authed():
            return self.reply(401, {"error": "bad token"})
        name = self.name_from_path()
        if name is None:
            return self.reply(400, {"error": "profile name must be letters, digits, space, dot, dash or underscore"})
        try:
            n = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.reply(400, {"error": "bad length"})
        if n <= 0 or n > MAX_BODY:
            return self.reply(413, {"error": "body must be 1 byte to 8 MB"})
        raw = self.rfile.read(n)
        try:
            doc = json.loads(raw)
        except Exception:
            return self.reply(400, {"error": "body is not JSON"})
        if not isinstance(doc, dict) or doc.get("app") != "ppl-theory":
            return self.reply(400, {"error": "not a PPL Theory export"})
        path = write_version(name, raw)
        return self.reply(200, {"ok": True, "stored": os.path.basename(path),
                                "versions": len(versions(name))})


def main():
    if not TOKEN:
        raise SystemExit(
            "Set PPL_SYNC_TOKEN first, e.g.\n"
            "  PPL_SYNC_TOKEN=$(python3 -c 'import secrets;print(secrets.token_urlsafe(32))')\n"
            "  echo $PPL_SYNC_TOKEN   # paste into the app\n"
            "  PPL_SYNC_TOKEN=$PPL_SYNC_TOKEN python3 tools/sync-server.py")
    os.makedirs(ROOT, exist_ok=True)
    print("ppl-sync on http://%s:%d" % (HOST, PORT))
    print("  storing   %s" % ROOT)
    print("  accepting %s" % ORIGIN)
    print("  keeping   last %d versions per profile" % KEEP_VERSIONS)
    if HOST not in ("127.0.0.1", "localhost", "::1"):
        print("  NOTE: bound beyond localhost. Put it behind Tailscale or a tunnel,")
        print("        not a port forward, and remember an HTTPS page cannot reach http://.")
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()


if __name__ == "__main__":
    main()
