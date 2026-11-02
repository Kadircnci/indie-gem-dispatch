import test from 'node:test';
import assert from 'node:assert/strict';
import {steamId,fetchSteam} from '../lib/steam.mjs';
import {makeHandler} from '../api/steam.js';
const ok=data=>({ok:true,status:200,text:async()=>JSON.stringify(data),json:async()=>data});
test('Steam accepts only fixed-host app URLs or valid numeric IDs',()=>{
 assert.equal(steamId('https://store.steampowered.com/app/4021890/Pizzapocalypse_2/'),'4021890');
 for(const value of ['https://evil.com/app/12','https://store.steampowered.com.evil.com/app/12','https://x@store.steampowered.com/app/12','0','4294967296','http://localhost/app/12'])assert.throws(()=>steamId(value));
});
test('Steam normalizes facts and official announcements; missing reviews stay unknown',async()=>{
 const calls=[];const result=await fetchSteam('12',{fetcher:async url=>{calls.push(url);if(url.includes('appdetails'))return ok({'12':{success:true,data:{steam_appid:12,name:'Test <b>Game</b>',type:'game',short_description:'Original &amp; text',platforms:{windows:true},release_date:{coming_soon:true,date:'2027'},demos:[{appid:13}],header_image:'https://evil.com/x.png'}}});if(url.includes('ISteamNews'))return ok({appnews:{newsitems:[{gid:'a',title:'Official',date:1,feedname:'steam_community_announcements',url:'https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/123'},{gid:'b',title:'External',date:1,feedname:'pcgamer',url:'https://evil.com/'}]}});throw Error('Unavailable');}});
 assert.equal(result.details.name,'Test Game');assert.equal(result.details.image,null);assert.deepEqual(result.details.demoIds,['13']);assert.equal(result.news.length,1);assert.equal(result.news[0].url,'https://store.steampowered.com/news/externalpost/steam_community_announcements/123');assert.equal(result.reviews,null);assert.ok(result.errors.length);assert.ok(calls.every(url=>!url.includes('key=')));
});
test('Steam API rejects anonymous and non-MFA callers before touching Steam',async()=>{
 const res=()=>({setHeader(){},status(n){this.code=n;return this;},json(v){this.body=v;return this;}});let lookups=0;
 const h=makeHandler({fetcher:async()=>ok({owner:{id:'test'},mfa:false}),loader:async()=>{lookups++;}});
 let r=res();await h({method:'POST',headers:{},body:{appid:'12'}},r);assert.equal(r.code,401);
 r=res();await h({method:'POST',headers:{authorization:'Bearer invalid'},body:{appid:'12'}},r);assert.equal(r.code,403);assert.equal(lookups,0);
});
test('Steam API checks owner authorization even when a lookup is cached',async()=>{
 const res=()=>({setHeader(){},status(n){this.code=n;return this;},json(v){this.body=v;return this;}});let authCalls=0,lookups=0;
 const h=makeHandler({fetcher:async()=>{authCalls++;return ok({owner:{id:'test'},mfa:true});},loader:async()=>{lookups++;return {details:{name:'Test'},news:[]};}});
 for(let i=0;i<2;i++){const r=res();await h({method:'POST',headers:{authorization:'Bearer test'},body:{appid:'999999'}},r);assert.equal(r.code,200);}
 assert.equal(authCalls,2);assert.equal(lookups,1);
});

test('public Steam panel preserves release windows, escapes source text and excludes tiny review samples',async()=>{
 const {steamPanel}=await import('./steam-panel.mjs');const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const game={store:'https://store.steampowered.com/app/12/',slug:'test-game'};
 const sample={apps:{12:{details:{name:'<Changed>',checkedAt:'2026-11-02T00:00:00Z',releaseText:'Q1 2027',comingSoon:true,platforms:['Windows'],demoIds:[],url:game.store},news:[],reviews:{total:2,label:'Positive'}}}};
 const html=steamPanel(game,sample,esc);assert.match(html,/Q1 2027/);assert.match(html,/&lt;Changed&gt;/);assert.ok(!html.includes('Steam user reviews:'));assert.ok(!html.includes('aggregateRating'));assert.ok(!steamPanel({store:'https://itch.io/'},sample,esc));
});
