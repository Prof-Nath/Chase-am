"""Optional Windows/local server. Directly opening index.html also works."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import argparse

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Serve CHASE AM locally')
    parser.add_argument('--lan', action='store_true', help='Allow phones on your trusted Wi-Fi to connect')
    args = parser.parse_args()
    host = '0.0.0.0' if args.lan else '127.0.0.1'
    root = Path(__file__).resolve().parent
    server = ThreadingHTTPServer((host, 4173), partial(SimpleHTTPRequestHandler, directory=str(root)))
    print('CHASE AM! local preview: http://127.0.0.1:4173', flush=True)
    if args.lan:
        print('LAN enabled. On your phone use http://YOUR-LAPTOP-IP:4173 on the same trusted Wi-Fi.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
