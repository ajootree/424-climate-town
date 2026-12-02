#!/usr/bin/env python3
"""Create delivery WebP files from preserved PNG originals; do not replace artwork.
Requires Pillow with WebP support. Sprite positions remain in original logical pixels.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import json,re
ROOT=Path(__file__).resolve().parent.parent
text=(ROOT/'asset-data.js').read_text();definitions=json.loads(re.search(r'export const IMAGE_FILES=(.*?);\n',text).group(1));sources={d['original']:d for d in definitions.values()}
def encode(entry):
 name,d=entry;src=ROOT/'assets'/name;im=Image.open(src);assert im.size==(d['width'],d['height']),f'{name}: original dimensions changed; update atlas coordinates before replacing this source'
 if im.mode=='RGBA':size=(round(im.width*.67),round(im.height*.67));quality=82
 else:
  factor=min(1,1440/im.width,900/im.height);size=(round(im.width*factor),round(im.height*factor));quality=76
 im=im.resize(size,Image.Resampling.LANCZOS);out=ROOT/'assets'/d['file'];out.parent.mkdir(parents=True,exist_ok=True);im.save(out,format='WEBP',quality=quality,method=6,exact=True,alpha_quality=100);return out.stat().st_size
with ThreadPoolExecutor(max_workers=4) as pool:sizes=list(pool.map(encode,sources.items()))
print(json.dumps({'images':len(sizes),'bytes':sum(sizes)}))
