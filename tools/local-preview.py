#!/usr/bin/env python3
"""Loopback-only built-site preview with exact local release-file mappings."""
import argparse
from functools import lru_cache
import http.server
import json
import mimetypes
from pathlib import Path
import re
import subprocess
import urllib.parse

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / 'docs/.vitepress/dist'


@lru_cache(maxsize=1)
def head_media():
    routes = json.loads(subprocess.check_output(['node', str(ROOT / 'tools/head-assets.mjs')], cwd=ROOT))
    return {route: ROOT / '.release' / route.removeprefix('/media/') for route in routes}


def local_media():
    # Rebuilt catalogs can add new review images while this preview stays open.
    catalog = json.loads((ROOT / 'catalog/releases.json').read_text())
    files = {item['path']: ROOT / '.release' / item['character'] / item['key'].rsplit('/', 1)[1]
             for item in catalog['assets']}
    film = json.loads((ROOT / 'docs/.vitepress/data/bonnie-pv.json').read_text())
    for item in film['copies'].values():
        name = item['file']
        if re.fullmatch(r'parkour-[0-9a-f]{16}\.mp4', name):
            files['/media/bonnie/' + name] = ROOT / '.release/bonnie' / name
    files.update(head_media())
    return files


def video_range(header, size):
    match = re.fullmatch(r'bytes=(\d{0,16})-(\d{0,16})', header, re.ASCII | re.I)
    if not match or not any(match.groups()):
        return None
    start, end = match.groups()
    if not start:
        return max(0, size - int(end)), size - 1
    return int(start), min(int(end), size - 1) if end else size - 1


class PreviewServer(http.server.ThreadingHTTPServer):
    # Chromium queues prefetch requests alongside the visible atlas plates.
    # The default backlog of five can reset connections during a fast switch.
    request_queue_size = 128


class Handler(http.server.BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.serve(head=True)

    def do_GET(self):
        self.serve(head=False)

    def serve(self, head):
        url = urllib.parse.urlsplit(self.path)
        if url.path == '/media' or url.path.startswith('/media/'):
            path = local_media().get(url.path) if not any(char in self.path for char in '?%\\#') else None
            if path is None or not path.is_file():
                return self.send_error(404)
        else:
            relative = urllib.parse.unquote(url.path).lstrip('/')
            if '..' in Path(relative).parts or '\\' in relative:
                return self.send_error(404)
            path = STATIC / relative
            if url.path.endswith('/'):
                path = path / 'index.html'
            elif not path.is_file():
                path = Path(str(path) + '.html')
            if not path.resolve().is_relative_to(STATIC.resolve()) or not path.is_file():
                return self.send_error(404)
        size = path.stat().st_size
        supports_range = path.suffix == '.mp4' or url.path.startswith('/media/bonnie/head/')
        portion = video_range(self.headers.get('Range', ''), size) if supports_range and not head else None
        start, end = portion or (0, size - 1)
        if portion and start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        self.send_response(206 if portion else 200)
        if supports_range:
            self.send_header('Accept-Ranges', 'bytes')
        if portion:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        if path.suffix == '.exr':
            self.send_header('Content-Type', 'image/x-exr')
            self.send_header('Content-Disposition', f'attachment; filename="{path.name}"')
        else:
            self.send_header('Content-Type', mimetypes.guess_type(path.name)[0] or 'application/octet-stream')
        remaining = end - start + 1
        self.send_header('Content-Length', str(remaining))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if not head:
            with path.open('rb') as source:
                source.seek(start)
                try:
                    while remaining and (chunk := source.read(min(1024 * 1024, remaining))):
                        self.wfile.write(chunk)
                        remaining -= len(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    pass  # Seeking or closing the player cancels an in-flight request.

    def log_message(self, *_):
        pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=4173)
    args = parser.parse_args()
    print(f'Local layout preview: http://127.0.0.1:{args.port}/', flush=True)
    PreviewServer(('127.0.0.1', args.port), Handler).serve_forever()
