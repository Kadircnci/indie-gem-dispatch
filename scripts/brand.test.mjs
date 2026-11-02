import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('brand favicon PNGs have real dimensions and homepage identifies the publication',()=>{
 for(const n of [96,192]){const b=fs.readFileSync(`public/favicon-${n}.png`);assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),n);assert.equal(b.readUInt32BE(20),n);}
 const html=fs.readFileSync('public/index.html','utf8');assert.match(html,/rel="icon" type="image\/png" sizes="96x96"/);assert.match(html,/Indie Gem Dispatch is an independent publication/);const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];assert.equal(graph.find(x=>x['@type']==='WebSite').name,'Indie Gem Dispatch');assert.equal(graph.find(x=>x['@type']==='WebSite').publisher['@id'],'https://indiegemdispatch.com/#organization');
 assert.match(fs.readFileSync('public/about.html','utf8'),/independent publication covering indie game news/);
});
