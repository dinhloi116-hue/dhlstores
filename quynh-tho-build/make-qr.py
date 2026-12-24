"""Refresh Web share codes when new product URLs are added. Requires reportlab."""
from reportlab.graphics.barcode import qrencoder
from pathlib import Path
from base64 import b64encode
import json, struct, zlib
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
origin="https://quynh-tho-handmade.onrender.com"
def chunk(name,payload):
    return struct.pack(">I",len(payload))+name+payload+struct.pack(">I",zlib.crc32(name+payload))
def qr(url):
    code=qrencoder.QRCode(None,qrencoder.QRErrorCorrectLevel.M)
    code.addData(url)
    code.make()
    scale=9
    width=(code.getModuleCount()+8)*scale
    space=b'\xff'*(scale*4)
    white=b'\x00'+b'\xff'*width
    raw=white*(scale*4)
    for row in code.modules:
        pixels=b''.join((b'\x00' if c else b'\xff')*scale for c in row)
        raw+=(b'\x00'+space+pixels+space)*scale
    raw+=white*(scale*4)
    assert len(raw)==width*(width+1)
    header=struct.pack(">IIBBBBB",width,width,8,0,0,0,0)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
    return b64encode(png).decode('ascii')
products=json.loads((root.parent/'quynh-tho-bio/catalog-feed.json').read_text())['products']
urls=[origin+'/']
for p in products:
    parsed=urlsplit(p['url'])
    urls.append(origin+parsed.path+('?' + parsed.query if parsed.query else ''))
(root/'web-qr.json').write_text(json.dumps({url:qr(url) for url in urls},indent=2)+'\n')
