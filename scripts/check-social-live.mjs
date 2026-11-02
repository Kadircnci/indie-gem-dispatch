import assert from 'node:assert/strict';
const base=process.env.SITE_ORIGIN||'https://indiegemdispatch.com';
const agents=['Twitterbot/1.0','facebookexternalhit/1.1','LinkedInBot/1.0','Discordbot/2.0','WhatsApp/2.24'];
for(const agent of agents){
 const response=await fetch(base,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,agent);
 const html=await response.text(),head=html.split('</head>')[0];
 const tags=new Map([...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)].map(m=>[m[1],m[2]]));
 for(const key of ['og:image','twitter:image','og:title','og:description','og:url','twitter:card','twitter:title','twitter:description'])assert.ok(tags.get(key),agent+': '+key);
 assert.equal(tags.get('twitter:card'),'summary_large_image');assert.equal(tags.get('og:image'),tags.get('twitter:image'));
 const imageUrl=tags.get('og:image').replaceAll('&amp;','&');assert.ok(imageUrl.startsWith('https://'));
 const image=await fetch(imageUrl,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(20000)});
 assert.equal(image.status,200,agent+' image');assert.match(image.headers.get('content-type'),/^image\/jpeg/);const bytes=await image.arrayBuffer();assert.ok(bytes.byteLength<1024*1024);
 console.log(JSON.stringify({agent,htmlStatus:response.status,imageStatus:image.status,image:imageUrl,bytes:bytes.byteLength,initialHtmlMetadata:true}));
}
for(const host of ['https://www.indiegemdispatch.com/','https://indie-gem-dispatch.vercel.app/']){
 const r=await fetch(host,{redirect:'manual',headers:{'User-Agent':'Twitterbot/1.0'},signal:AbortSignal.timeout(20000)});assert.equal(r.status,308);assert.equal(r.headers.get('location'),base+'/');console.log(JSON.stringify({url:host,status:r.status,location:r.headers.get('location')}));
}
const robots=await fetch(base+'/robots.txt',{headers:{'User-Agent':'Twitterbot/1.0'}}).then(r=>r.text());assert.ok(!/^Disallow:\s*\/\s*$/m.test(robots));
console.log('Social crawler HTTP checks passed. External platform cache/rendering requires its own observation.');
