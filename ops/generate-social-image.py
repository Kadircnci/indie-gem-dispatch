"""Run with: uv run --with pillow python ops/generate-social-image.py"""
from pathlib import Path
from PIL import Image
import hashlib,io,json
root=Path(__file__).resolve().parents[1]
with Image.open(root/'public/assets/social.png') as im:
 image=im.convert('RGB').resize((1200,630),Image.Resampling.LANCZOS)
 data=io.BytesIO();image.save(data,'JPEG',quality=92,optimize=True,progressive=False)
blob=data.getvalue();name='indie-gem-dispatch-'+hashlib.sha256(blob).hexdigest()[:12]+'.jpg'
folder=root/'public/assets/social';folder.mkdir(parents=True,exist_ok=True);(folder/name).write_bytes(blob)
manifest={'path':'/assets/social/'+name,'width':1200,'height':630,'type':'image/jpeg','alt':'Indie Gem Dispatch — Small studios. Big imagination. Pixel-art purple and blue gem on a dark background.'}
(root/'content/social-image.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f'Generated {name}: {len(blob)} bytes, 1200×630')
