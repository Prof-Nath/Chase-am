"""HTTP delivery checks only: these do not render the game or test a browser."""
import importlib.util
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('phone_server', ROOT / 'serve-phone-test.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class DeliveryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), partial(module.PlaytestHandler, directory=str(ROOT / 'dist')))
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def test_entry_and_dependencies(self):
        with urlopen(self.base + '/') as response:
            self.assertTrue(response.url.endswith('/3d/'))
            self.assertIn(b'ENTER THE STREET', response.read())
        for path in ['3d/game-3d.js', '3d/styles.css', 'CHASE-AM-3D-Prototype.html']:
            with urlopen(self.base + '/' + path) as response:
                self.assertEqual(response.status, 200)
                self.assertGreater(len(response.read()), 100)
                self.assertEqual(response.headers['Cache-Control'], 'no-store')

    def test_exact_canvas_fallback(self):
        with urlopen(self.base + '/legacy/0.3/') as response:
            self.assertEqual(response.read(), (ROOT / 'preserved/canvas-0.3.html').read_bytes())

    def test_no_source_or_listing(self):
        for path in ['package.json', '.git/config', '%2e%2e/package.json', 'legacy/']:
            with self.assertRaises(HTTPError) as error:
                urlopen(self.base + '/' + path)
            self.assertEqual(error.exception.code, 404)


if __name__ == '__main__':
    unittest.main()
