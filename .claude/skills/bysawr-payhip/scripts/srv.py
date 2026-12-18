"""Lokal filserver med CORS, så Payhip-siden i Chrome kan hente store filer.
Bruk: python3 srv.py "/sti/til/mappen"   (svarer på http://127.0.0.1:8765/)"""
import http.server, sys, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()
os.chdir(sys.argv[1])
http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H).serve_forever()
