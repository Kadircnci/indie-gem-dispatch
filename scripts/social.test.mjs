import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {socialMetadata,brandSocialImage} from './social-metadata.mjs';
const tags=html=>new Map([...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)].map(m=>[m[1],m[2]]));
test('social cards have explicit, escaped OG and Twitter fields for each static public page',()=>{
 for(const file of fs.readdirSync('public',{recursive:true}).filter(f=>f.endsWith('.html')&&!['admin.html','404.html'].includes(f))){
  const html=fs.readFileSync('public/'+file,'utf8'),head=html.slice(0,html.indexOf('</head>')),meta=tags(head);
  for(const k of ['og:title','og:description','og:url','og:image','og:image:secure_url','og:image:alt','twitter:title','twitter:description','twitter:card','twitter:image','twitter:image:alt']){
   assert.ok(meta.get(k),`${file}: ${k}`);
   assert.equal([...head.matchAll(new RegExp(`(?:property|name)="${k}"`,'g'))].length,1,`${file}: duplicate ${k}`);
  }
  assert.equal(meta.get('twitter:card'),'summary_large_image');
  assert.equal(meta.get('og:image'),meta.get('twitter:image'));
  assert.equal(meta.get('og:image'),meta.get('og:image:secure_url'));
  assert.ok(meta.get('og:image').startsWith('https://'));
  assert.equal(meta.get('og:url'),head.match(/rel="canonical" href="([^"]+)"/)[1]);
 }
 const escaped=socialMetadata({title:'A "gem" & <game>',description:'Useful & accurate',url:'/',image:'https://example.com/game.jpg?a=1&b=2'});
 assert.ok(escaped.includes('A &quot;gem&quot; &amp; &lt;game&gt;'));
 assert.ok(escaped.includes('game.jpg?a=1&amp;b=2'));
});
test('default social image is a small real 1200×630 JPEG with dimensions in HTML',()=>{
 const b=fs.readFileSync('public'+brandSocialImage.path);assert.equal(b.readUInt16BE(0),0xffd8);assert.ok(b.length<1024*1024);
 let dimensions;for(let i=2;i<b.length;){if(b[i++]!==0xff)break;const marker=b[i++];if(marker===0xd9||marker===0xda)break;const length=b.readUInt16BE(i);if([0xc0,0xc1,0xc2].includes(marker)){dimensions=[b.readUInt16BE(i+5),b.readUInt16BE(i+3)];break;}i+=length;}
 assert.deepEqual(dimensions,[1200,630]);
 const meta=tags(fs.readFileSync('public/index.html','utf8'));assert.equal(meta.get('og:image:width'),'1200');assert.equal(meta.get('og:image:height'),'630');assert.equal(meta.get('og:image:type'),'image/jpeg');
 assert.equal(meta.get('og:image'),'https://indiegemdispatch.com'+brandSocialImage.path);
});
