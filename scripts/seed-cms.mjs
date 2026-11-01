import fs from 'node:fs';
const q=v=>"'"+JSON.stringify(v).replaceAll("'","''")+"'::jsonb";
const read=dir=>fs.readdirSync(dir).filter(x=>x.endsWith('.json')).map(x=>JSON.parse(fs.readFileSync(dir+'/'+x)));
const settings={tagline:'INDEPENDENT GAMES. UNEXPECTED FINDS.',homeHeading:'Indie games. In the spotlight.',siteDescription:'Indie game news, developer updates, playable demos and source-verified discoveries. Find your next game with Indie Gem Dispatch.',submissionsOpen:true,featuredGameSlugs:read('content/games').map(g=>g.slug)};
let sql='begin;\n';
for(const [kind,dir] of [['game','games'],['news','news'],['guide','articles']])for(const payload of read('content/'+dir))sql+=`insert into public.igd_cms_documents(kind,slug,payload,live_payload,published_at) values('${kind}','${payload.slug}',${q(payload)},${q(payload)},now()) on conflict(kind,slug) do nothing;\n`;
sql+=`update public.igd_cms_settings set payload=${q(settings)},live_payload=${q(settings)},assets=${q(JSON.parse(fs.readFileSync('content/artwork.json')))} where singleton;\n`;
sql+="insert into public.igd_cms_revisions(document_id,version,payload,operation) select id,version,payload,'initial_import' from public.igd_cms_documents d where not exists(select 1 from public.igd_cms_revisions r where r.document_id=d.id);\nselect public.igd_cms_snapshot();\ncommit;\nselect count(*) as imported from public.igd_cms_documents;";
fs.writeFileSync('backend/seed-cms.sql',sql);
