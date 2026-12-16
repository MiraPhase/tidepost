"""Rebuild a compact OFL subset for the fixed display headings."""
from pathlib import Path
import argparse
from fontTools.ttLib import TTFont
from fontTools import subset
parser=argparse.ArgumentParser(description='Generate an optional display font from a Noto Serif CJK Bold collection')
parser.add_argument('collection',type=Path,help='NotoSerifCJK-Bold.ttc')
parser.add_argument('--index',type=int,default=2,help='Simplified Chinese member of the collection')
parser.add_argument('--out',type=Path,default=Path('Tidepost-Bold.woff'))
args=parser.parse_args()
if args.out.exists():parser.error('Choose a new output filename with --out.')
d=Path(__file__).resolve().parents[1]/'docs'
cjk=''.join(f.read_text(encoding='utf8') for f in list(d.glob('*.html'))+list(d.glob('*.mjs')))
cjk=''.join(sorted(set(ch for ch in cjk if 0x3000<=ord(ch)<=0x9fff or 0xfe30<=ord(ch)<=0xff65)))
font=TTFont(args.collection,fontNumber=args.index)
for n in [0,13,14]:
 print(font['name'].getDebugName(n))
opts=subset.Options()
opts.name_IDs=[0,1,2,3,4,5,6,13,14]
s=subset.Subsetter(options=opts)
s.populate(text=cjk)
s.subset(font)
for rec in font['name'].names:
 if rec.nameID in {1,3,4,6}:
  name={1:"Tidepost Song",3:"TidepostSong-Bold-1.0",4:"Tidepost Song Bold",6:"TidepostSong-Bold"}[rec.nameID]
  rec.string=name.encode(rec.getEncoding())
font.flavor="woff"
font.save(args.out)
print(len(cjk),'characters')
print('Check the subset, keep the OFL notice and preserve attribution before replacing docs/font/press.woff.')
