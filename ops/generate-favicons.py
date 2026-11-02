"""Render the existing rectilinear pixel-gem SVG, without raster or design changes."""
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image, ImageDraw
root=ET.parse('public/assets/gem.svg').getroot()
im=Image.new('RGBA',(64,64))
for path in root:
    parts=re.findall(r'[MmHhVvLlZz]|-?\d+(?:\.\d+)?',path.attrib['d'])
    i=0;command=None;x=y=0;points=[]
    while i<len(parts):
        if parts[i].isalpha():
            command=parts[i];i+=1
            if command.lower()=='z':
                ImageDraw.Draw(im).polygon(points,fill=path.attrib['fill']);points=[];continue
        if command in ['M','L']:
            x=float(parts[i]);y=float(parts[i+1]);i+=2
        elif command=='h': x+=float(parts[i]);i+=1
        elif command=='v': y+=float(parts[i]);i+=1
        elif command=='H': x=float(parts[i]);i+=1
        elif command=='V': y=float(parts[i]);i+=1
        else: raise ValueError(command)
        points.append((x,y))
    if points: ImageDraw.Draw(im).polygon(points,fill=path.attrib['fill'])
for name,n in [('favicon-96.png',96),('favicon-192.png',192),('apple-touch-icon.png',180),('assets/brand-icon.png',192)]:
    canvas=Image.new('RGBA',(n,n),'#0b0c14')
    size=int(n*.8);gem=im.resize((size,size),Image.Resampling.NEAREST)
    canvas.alpha_composite(gem,((n-size)//2,(n-size)//2))
    canvas.convert('RGB').save(Path('public')/name)
