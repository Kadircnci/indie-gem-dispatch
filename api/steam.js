import {fetchSteam,steamId} from '../lib/steam.mjs';
const cms='https://imhypkmujeozkqzredsa.supabase.co/functions/v1/cms';
const key='sb_publishable_LnZ7WRY5ufSxUivembxmwA_tRYqzCT3';
const cache=new Map();
export function makeHandler({fetcher=fetch,loader=fetchSteam}={}){return async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex');
 if(req.method!=='POST')return res.status(405).json({error:'Use POST'});
 const token=req.headers.authorization;if(!/^Bearer [^\s]+$/.test(token||''))return res.status(401).json({error:'Owner sign-in required'});
 try{
 const auth=await fetcher(cms,{method:'POST',headers:{Authorization:token,apikey:key,'Content-Type':'application/json',Origin:'https://indiegemdispatch.com'},body:JSON.stringify({action:'session'}),signal:AbortSignal.timeout(12000)});
 if(!auth.ok)return res.status(auth.status===401?401:403).json({error:'Owner access required'});
 const security=await auth.json();if(!security.owner?.id||security.mfa!==true)return res.status(403).json({error:'Two-factor owner verification required'});
 const id=steamId(req.body?.appid);const cached=cache.get(id);if(cached&&cached.expires>Date.now())return res.status(200).json(cached.data);
 const data=await loader(id);if(!data.details&&!data.news.length)return res.status(502).json({error:'Steam is unavailable. Your existing content has not changed.'});
 if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(id,{expires:Date.now()+900000,data});return res.status(200).json(data);
 }catch(e){return res.status(e.message.startsWith('Enter a valid')?400:502).json({error:e.message.startsWith('Enter a valid')?e.message:'Steam lookup unavailable. Try again later.'});}
};}
export default makeHandler();
