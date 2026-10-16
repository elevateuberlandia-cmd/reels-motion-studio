"""Preview without package installation. Python 3.11+, byte-range support for AAC seeking."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from pathlib import Path
import argparse,re
R=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-store');super().end_headers()
    def send_head(self):
        self.remaining=None
        p=Path(self.translate_path(self.path))
        if p.is_dir():return super().send_head()
        try:f=p.open('rb')
        except OSError:self.send_error(404);return None
        size=p.stat().st_size;start=0;end=size-1;status=200
        header=self.headers.get('Range')
        if header:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',header)
            if not m:
                f.close();self.send_error(416);return None
            a,b=m.groups()
            if a:start=int(a);end=min(int(b),end) if b else end
            else:start=max(0,size-int(b or 0))
            if start>end or start>=size:
                f.close();self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.end_headers();return None
            status=206
        self.send_response(status);self.send_header('Content-Type','audio/mp4' if p.suffix=='.m4a' else self.guess_type(str(p)))
        self.send_header('Content-Length',str(end-start+1));self.send_header('Accept-Ranges','bytes')
        if status==206:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.end_headers();f.seek(start);self.remaining=end-start+1;return f
    def copyfile(self,source,output):
        if self.remaining is None:return super().copyfile(source,output)
        while self.remaining:
            data=source.read(min(65536,self.remaining))
            if not data:break
            output.write(data);self.remaining-=len(data)
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--port',type=int,default=8021);args=ap.parse_args()
    srv=ThreadingHTTPServer(('127.0.0.1',args.port),partial(Handler,directory=str(R)))
    print(f'Preview: http://127.0.0.1:{args.port}/',flush=True)
    try:srv.serve_forever()
    except KeyboardInterrupt:pass
    finally:srv.server_close()
