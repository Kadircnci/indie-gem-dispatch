import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {mayMeasure,safeReferrer,articleIdentity,storeIdentity} from '../src/measurement-policy.js';
const valid={choice:'granted',doNotTrack:null,globalPrivacyControl:false,hostname:'indiegemdispatch.com',pathname:'/news/story'};
test('GA4 requires explicit consent on public production pages and honors browser privacy signals',()=>{
 assert.equal(mayMeasure(valid),true);
 for(const v of [{choice:null},{choice:'denied'},{doNotTrack:'1'},{globalPrivacyControl:true},{hostname:'localhost'},{pathname:'/admin'},{pathname:'/admin/settings'}])assert.equal(mayMeasure({...valid,...v}),false);
});
test('measurement only extracts public content identifiers and drops referrer query data',()=>{
 assert.equal(safeReferrer('https://example.com/private?email=hidden@example.com#token'),'https://example.com/');assert.equal(safeReferrer('javascript:alert(1)'),'');
 assert.deepEqual(articleIdentity('/news/demo-update'),{content_type:'news',content_id:'demo-update'});assert.equal(articleIdentity('/submit'),null);
 assert.deepEqual(storeIdentity({dataset:{outbound:'petaldoku'},href:'https://bonartgames.itch.io/petaldoku?secret=not-collected'}),{game_slug:'petaldoku',store_host:'bonartgames.itch.io'});
});
test('GA4 runtime sends no Google requests without consent and sanitizes accepted page views',()=>{
 function run(value){const appended=[],listeners={};const window={addEventListener:(n,f)=>listeners[n]=f};
  const context={window,location:{hostname:'indiegemdispatch.com',pathname:'/news/demo-update',search:'?email=private@example.com',hash:'#token'},navigator:{},localStorage:{getItem:()=>JSON.stringify({value})},performance:{now:()=>0},setInterval:()=>0,URL,document:{referrer:'https://example.com/private?email=private@example.com',title:'Demo update',head:{append:x=>appended.push(x)},addEventListener:(n,f)=>listeners[n]=f,createElement:()=>({}),querySelector:()=>null}};
  vm.runInNewContext(fs.readFileSync('public/ga4.js','utf8'),context);
  return {appended,window};
 }
 const denied=run('denied');assert.equal(denied.appended.length,0);assert.equal(denied.window.dataLayer,undefined);
 const accepted=run('granted');assert.equal(accepted.appended.length,1);assert.match(accepted.appended[0].src,/googletagmanager.com/);
 const data=JSON.stringify(accepted.window.dataLayer);assert.ok(!data.includes('private@example.com'));assert.ok(!data.includes('#token'));assert.ok(data.includes('page_view'));assert.ok(data.includes('https://indiegemdispatch.com/news/demo-update'));
});
