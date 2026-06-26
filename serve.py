# Local dev server that tells the browser never to cache, so every edit you
# make shows up immediately on refresh / navigation (no more stale pages).
# Run it with:  python3 serve.py     then open http://localhost:8765
import http.server
import socketserver

PORT = 8765


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


with socketserver.TCPServer(("", PORT), NoCacheHandler) as httpd:
    print(f"Serving (no-cache) at http://localhost:{PORT}")
    httpd.serve_forever()
