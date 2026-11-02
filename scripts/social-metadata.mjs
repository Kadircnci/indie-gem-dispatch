import fs from 'node:fs';
import {absoluteUrl} from './seo.mjs';
export const brandSocialImage=JSON.parse(fs.readFileSync(new URL('../content/social-image.json',import.meta.url)));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function socialMetadata({title,description,url,type='website',image,imageAlt}){
 const src=absoluteUrl(image||brandSocialImage.path),brand=src===absoluteUrl(brandSocialImage.path);
 const alt=imageAlt||(brand?brandSocialImage.alt:title);
 const tags={
  'og:site_name':'Indie Gem Dispatch','og:locale':'en_US','og:type':type,
  'og:title':title,'og:description':description,'og:url':absoluteUrl(url),
  'og:image':src,'og:image:secure_url':src,'og:image:alt':alt,
  ...(brand?{'og:image:type':brandSocialImage.type,'og:image:width':brandSocialImage.width,'og:image:height':brandSocialImage.height}:{}),
 };
 const twitter={'twitter:card':'summary_large_image','twitter:site':'@IndieGemHQ','twitter:title':title,'twitter:description':description,'twitter:image':src,'twitter:image:alt':alt};
 return Object.entries(tags).map(([k,v])=>`<meta property="${k}" content="${esc(v)}">`).join('')+Object.entries(twitter).map(([k,v])=>`<meta name="${k}" content="${esc(v)}">`).join('');
}
