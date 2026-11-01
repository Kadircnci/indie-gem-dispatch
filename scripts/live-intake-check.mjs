import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
const base='https://imhypkmujeozkqzredsa.supabase.co',key='sb_publishable_LnZ7WRY5ufSxUivembxmwA_tRYqzCT3';
async function api(data,token){const r=await fetch(base+'/functions/v1/intake',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});return {status:r.status,data:await r.json()};}
assert.equal((await api({action:'admin_list'})).status,401);
assert.equal((await api({action:'admin_list'},'forged-token')).status,401);
const read=await fetch(base+'/rest/v1/igd_submissions?select=*',{headers:{apikey:key}});assert.equal(read.status,401);
assert.equal((await api({action:'submit',consent:false})).status,400);
const solve=async()=>{const {data}=await api({action:'challenge'});assert.ok(data.challenge);for(let n=0;n<10000000;n++)if(crypto.createHash('sha256').update(data.challenge+':'+n).digest('hex').startsWith('000'))return {challenge:data.challenge,proof:n};throw Error('proof failed');};
const payload={action:'submit',consent:true,game:'IGD QA — disposable integration test',studio:'Internal QA',email:'qa@example.invalid',url:'https://example.com/qa',genre:'Puzzle',description:'Disposable end-to-end verification; do not publish.',release_status:'In development',trailer:'',press:'',website:''};
const first={...payload,...await solve()};const saved=await api(first);assert.equal(saved.status,201,JSON.stringify(saved));assert.ok(saved.data.saved);const ids=[saved.data.id];
assert.equal((await api(first)).status,409);
for(let i=0;i<2;i++){const r=await api({...payload,...await solve()});assert.equal(r.status,201,JSON.stringify(r));ids.push(r.data.id);}
assert.equal((await api({...payload,...await solve()})).status,429);
assert.equal((await api({action:'event',event:'unexpected',slug:'all'})).status,400);
fs.writeFileSync('backend/qa-ids.json',JSON.stringify(ids));
console.log('PASS: anonymous/forged admin access denied, public reads denied, consent enforced, real persistence confirmed, replay rejected, hourly rate limit enforced, invalid events rejected.');
