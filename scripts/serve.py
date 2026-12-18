"""Serve this checkout on loopback, revalidating even during rapid edits."""

import argparse
import gzip
import io
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


@lru_cache(maxsize=96)
def compressed(path, revision):
    return gzip.compress(path.read_bytes(), compresslevel=5)


class DevelopmentServer(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, must-revalidate')
        super().end_headers()

    def send_head(self):
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            path = path / 'index.html'
        if not path.is_file():
            return super().send_head()
        accepts = self.headers.get('Accept-Encoding', '').split(',')
        encode = 'gzip' in [token.strip() for token in accepts] and path.suffix in {
            '.html', '.js', '.json', '.glb', '.css', '.svg'
        }
        stat = path.stat()
        revision = f'{stat.st_mtime_ns:x}-{stat.st_size:x}-{int(encode)}'
        tag = f'"{revision}"'
        unchanged = self.headers.get('If-None-Match') == tag
        self.send_response(304 if unchanged else 200)
        self.send_header('ETag', tag)
        self.send_header('Vary', 'Accept-Encoding')
        if unchanged:
            self.end_headers()
            return None
        self.send_header('Content-Type', self.guess_type(str(path)))
        if encode:
            data = compressed(path, revision)
            self.send_header('Content-Encoding', 'gzip')
            length = len(data)
            body = io.BytesIO(data)
        else:
            length = stat.st_size
            body = path.open('rb')
        self.send_header('Content-Length', str(length))
        self.end_headers()
        return body


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('port', type=int, default=8090, nargs='?')
    port = parser.parse_args().port
    with ThreadingHTTPServer(('127.0.0.1', port), DevelopmentServer) as server:
        print(f'LateForClass at http://localhost:{port}/', flush=True)
        server.serve_forever()
