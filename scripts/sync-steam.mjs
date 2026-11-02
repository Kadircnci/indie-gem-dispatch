import fs from 'node:fs';
import {fetchSteam,steamId} from '../lib/steam.mjs';
import {loadPublished} from './cms-source.mjs';
const published=await loadPublished();
const games=published?.data.games||fs.readdirSync('content/games').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('content/games/'+f)));
const previous=fs.existsSync('content/steam-snapshot.json')?JSON.parse(fs.readFileSync('content/steam-snapshot.json')):{apps:{}};
const apps={};let successes=0;
for(const g of games){let id;try{id=steamId(g.store);}catch{continue;}
 const data=await fetchSteam(id);if(data.details||data.news.length){apps[id]=data;successes++;}else if(previous.apps[id])apps[id]={...previous.apps[id],errors:data.errors};
 console.log(id+': '+(data.details?.name||'kept previous facts / unavailable'));
}
if(!successes)throw Error('No Steam data fetched; keeping previous snapshot');
fs.writeFileSync('content/steam-snapshot.json',JSON.stringify({updatedAt:new Date().toISOString(),apps},null,2)+'\n');
