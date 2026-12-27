import functools
import http.server
import os
import socketserver

PORT = 8765
ROOT = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()


if __name__ == '__main__':
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    # 仅绑定本机回环地址，避免局域网其他设备访问
    with socketserver.TCPServer(('127.0.0.1', PORT), handler) as httpd:
        print('Watermark server running at http://127.0.0.1:%d/' % PORT, flush=True)
        httpd.serve_forever()
