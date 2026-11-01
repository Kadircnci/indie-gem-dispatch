import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newsImage,sitemapEntry} from './seo.mjs';
test('article metadata resolves local and uploaded images to one valid absolute URL',()=>{
 const upload='https://example.supabase.co/storage/v1/object/public/editorial-media/cover.webp';
 assert.equal(newsImage({image:upload},{}),upload);
 assert.equal(newsImage({image:'/assets/petaldoku.png'},{}),'https://indiegemdispatch.com/assets/petaldoku.webp');
 assert.equal(newsImage({}, {src:'/assets/petaldoku.png'}),'https://indiegemdispatch.com/assets/petaldoku.webp');
 assert.equal(newsImage({}, {articleImage:upload}),upload);
});
test('sitemap dates reflect article changes rather than deployment timestamps',()=>{
 assert.match(sitemapEntry('/news/story',{'@type':'NewsArticle',dateModified:'2026-10-01T12:00:00Z'}),/<lastmod>2026-10-01T12:00:00.000Z<\/lastmod>/);
 assert.ok(!sitemapEntry('/',{'@type':'WebSite'}).includes('lastmod'));
});
test('live templates expose usable article images and descriptive news anchors',()=>{
 for(const file of fs.readdirSync('public/news').filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync('public/news/'+file,'utf8');
  const article=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'].find(x=>x['@type']==='NewsArticle');
  const image=new URL(article.image);assert.equal(image.protocol,'https:');assert.ok(!image.pathname.includes('https:'));
  assert.ok(html.includes(`property="og:image" content="${article.image.replaceAll('&','&amp;')}"`));
 }
 assert.ok(!fs.readFileSync('public/index.html','utf8').includes('>Read more'));
 assert.ok(fs.readFileSync('public/robots.txt','utf8').includes('/news-sitemap.xml'));
 const config=JSON.parse(fs.readFileSync('vercel.json'));
 for(const host of ['www.indiegemdispatch.com','indie-gem-dispatch.vercel.app'])assert.ok(config.redirects.some(r=>r.source==='/'&&r.destination==='https://indiegemdispatch.com/'&&r.permanent&&r.has.some(h=>h.type==='host'&&h.value===host)));
});
