import fs from 'node:fs';
const news=(fs.existsSync('.build/content-source.json')?JSON.parse(fs.readFileSync('.build/content-source.json')).news:fs.readdirSync('content/news').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('content/news/'+f)))).filter(a=>!a.draft);
fs.writeFileSync('api/news-sitemap.js',`const articles=${JSON.stringify(news.map(a=>({slug:a.slug,title:a.title,published:a.published})))};
export default function handler(req,res){
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const current=articles.filter(a=>Date.now()-Date.parse(a.published)<=172800000&&Date.parse(a.published)<=Date.now()).slice(0,1000);
 res.setHeader('Content-Type','application/xml; charset=utf-8');res.setHeader('Cache-Control','public,max-age=0,s-maxage=300');
 res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">'+current.map(a=>'<url><loc>https://indiegemdispatch.com/news/'+a.slug+'</loc><news:news><news:publication><news:name>Indie Gem Dispatch</news:name><news:language>en</news:language></news:publication><news:publication_date>'+a.published+'</news:publication_date><news:title>'+esc(a.title)+'</news:title></news:news></url>').join('')+'</urlset>');
}`);
