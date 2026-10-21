"""Serve only the compiled CHASE AM builds, optionally to a trusted Wi-Fi LAN.

No dependencies beyond Python 3. Run npm run build first in a source checkout.
The downloadable phone kit already includes dist/ and needs no Node installation.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
from urllib.parse import unquote, urlsplit


class PlaytestHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path == '/':
            self.send_response(302)
            self.send_header('Location', '/3d/')
            self.end_headers()
            return
        super().do_GET()

    def send_head(self):
        relative = unquote(urlsplit(self.path).path).lstrip('/')
        root = Path(self.directory).resolve()
        candidate = (root / relative).resolve()
        # Do not expose source, hidden files, symlink escapes or folder listings.
        if any(part.startswith('.') for part in Path(relative).parts):
            self.send_error(404)
            return None
        if not candidate.is_relative_to(root):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404, 'No playable page at this address')
        return None

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def lan_addresses():
    try:
        return sorted({item[4][0] for item in socket.getaddrinfo(
            socket.gethostname(), None, socket.AF_INET)
            if not item[4][0].startswith('127.')})
    except OSError:
        return []


def main():
    parser = argparse.ArgumentParser(description='CHASE AM! Android Wi-Fi playtest')
    parser.add_argument('--lan', action='store_true', help='Allow devices on your trusted Wi-Fi')
    parser.add_argument('--port', type=int, default=4175)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent / 'dist'
    required = ['3d/index.html', '3d/game-3d.js', '3d/styles.css', 'CHASE-AM-Play-0.3.html']
    missing = [name for name in required if not (root / name).is_file()]
    if missing:
        parser.exit(1, 'Build files are missing. Extract the complete phone kit, or run npm run build.\n')
    if not 1 <= args.port <= 65535:
        parser.error('--port must be between 1 and 65535')
    host = '0.0.0.0' if args.lan else '127.0.0.1'
    try:
        server = ThreadingHTTPServer((host, args.port), partial(PlaytestHandler, directory=str(root)))
    except OSError as error:
        parser.exit(1, f'Cannot start on port {args.port}: {error}\nTry --port 4176.\n')
    print(f'CHASE AM! laptop: http://127.0.0.1:{args.port}/3d/', flush=True)
    if args.lan:
        print('Phone: use the same trusted Wi-Fi, then open one of these addresses in Chrome:', flush=True)
        for ip in lan_addresses():
            print(f'  http://{ip}:{args.port}/3d/', flush=True)
        print(f'If none works: run ipconfig and use the Wi-Fi IPv4 address with :{args.port}/3d/.', flush=True)
        print('The phone must use the laptop address, not 127.0.0.1. Close this window to stop sharing.', flush=True)
    print('No login is required. Graphical and Android gameplay acceptance are still pending.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
