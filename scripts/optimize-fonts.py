#!/usr/bin/env python3
"""WOFF -> WOFF2 transport compression, preserving the complete Unicode map.
Requires fontTools and brotli (available in this workspace's /usr/bin/python3).
"""
from pathlib import Path
from fontTools.ttLib import TTFont
ROOT=Path(__file__).resolve().parent.parent
for src in (ROOT/'assets/fonts').glob('*.woff'):
 font=TTFont(src);original=font.getBestCmap();font.flavor='woff2';dest=ROOT/'assets/fonts/optimized'/src.with_suffix('.woff2').name;dest.parent.mkdir(parents=True,exist_ok=True);font.save(dest);assert TTFont(dest).getBestCmap()==original;print(src.name,src.stat().st_size,'->',dest.stat().st_size)
