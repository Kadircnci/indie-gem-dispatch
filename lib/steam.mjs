const store='https://store.steampowered.com';
export function steamId(value){const s=String(value||'').trim();if(/^[1-9]\d{0,9}$/.test(s)&&Number(s)<=4294967295)return s;try{const u=new URL(s);if(u.protocol==='https:'&&u.hostname==='store.steampowered.com'&&!u.username&&!u.password){const id=u.pathname.match(/^\/app\/([1-9]\d{0,9})(?:\/|$)/)?.[1];if(id)return steamId(id);}}catch{}throw Error('Enter a valid Steam app URL or App ID.');}
const text=(s,max=2000)=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|#39|lt|gt);/g,s=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>'}[s])).replace(/\s+/g,' ').trim().slice(0,max);
function safeUrl(value,hosts){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&hosts.some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?u.href:null;}catch{return null;}}
export function normalizeDetails(id,data){if(!data?.name||String(data.steam_appid)!==String(id))throw Error('Steam did not return this app.');return {appid:String(id),name:text(data.name,180),type:text(data.type,30),description:text(data.short_description,500),developers:(data.developers||[]).map(x=>text(x,120)).slice(0,10),publishers:(data.publishers||[]).map(x=>text(x,120)).slice(0,10),genres:(data.genres||[]).map(x=>text(x.description,80)).slice(0,12),platforms:Object.entries(data.platforms||{}).filter(([,v])=>v===true).map(([k])=>({windows:'Windows',mac:'macOS',linux:'Linux'}[k])).filter(Boolean),comingSoon:!!data.release_date?.coming_soon,releaseText:text(data.release_date?.date,100),free:!!data.is_free,demoIds:(data.demos||[]).map(x=>String(x.appid)).filter(x=>/^[1-9]\d*$/.test(x)).slice(0,10),image:safeUrl(data.header_image,['steamstatic.com','steamcdn-a.akamaihd.net']),url:store+'/app/'+id+'/',checkedAt:new Date().toISOString()};}
export async function fetchSteam(value,{fetcher=fetch}={}){
 const id=steamId(value),errors=[];
 async function get(url){const r=await fetcher(url,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'application/json'}});if(!r.ok)throw Error('Steam returned HTTP '+r.status);const body=await r.text();if(body.length>2000000)throw Error('Steam response too large');return JSON.parse(body);}
 const tasks=await Promise.allSettled([
 get(store+'/api/appdetails?appids='+id+'&l=english&cc=us'),
 get('https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid='+id+'&count=8&maxlength=300&feeds=steam_community_announcements'),
 get('https://api.steampowered.com/IUserReviewsService/GetAppReviews/v1/?input_json='+encodeURIComponent(JSON.stringify({appid:Number(id),languages:['all'],num_per_page:1,review_type:0,purchase_type:0})))
 ]);
 const [d,n,r]=tasks;let details=null,news=[],reviews=null;
 try{if(d.status==='rejected')throw d.reason;if(!d.value[id]?.success)throw Error('Store entry unavailable');details=normalizeDetails(id,d.value[id].data);}catch(e){errors.push('Store: '+e.message);}
 if(n.status==='fulfilled')news=(n.value.appnews?.newsitems||[]).filter(x=>x.feedname==='steam_community_announcements').map(x=>({id:String(x.gid),title:text(x.title,180),date:new Date(x.date*1000).toISOString(),url:safeUrl(x.url,['steampowered.com','steamcommunity.com'])})).filter(x=>x.url);else errors.push('Announcements temporarily unavailable');
 if(r.status==='fulfilled'){const q=r.value.response?.query_summary||r.value.query_summary;if(q&&Number.isSafeInteger(q.total_reviews)&&q.total_reviews>=0)reviews={total:q.total_reviews,positive:q.total_positive,negative:q.total_negative,label:text(q.review_score_desc,100),scope:'All languages; Steam purchases; off-topic activity filtered'};}else errors.push('Reviews temporarily unavailable');
 return {appid:id,checkedAt:new Date().toISOString(),details,news,reviews,errors};
}
