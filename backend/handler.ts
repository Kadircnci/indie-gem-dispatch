import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
const url=Deno.env.get('SUPABASE_URL')!;
const secret=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const enc=new TextEncoder();
const hmacKey=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const hash=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const sign=async(s:string)=>hex(await crypto.subtle.sign('HMAC',hmacKey,enc.encode(s)));
const origins=new Set(['https://indiegemdispatch.com','https://www.indiegemdispatch.com']);
const allowedEvents=new Set(['game_view','store_click','dm_open']);
function headers(origin:string){return {'Access-Control-Allow-Origin':origins.has(origin)?origin:'https://indiegemdispatch.com','Vary':'Origin','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};}
export async function handler(req:Request):Promise<Response>{
 const origin=req.headers.get('Origin')||'';const h=headers(origin);const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:h});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:h});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 if(origin&&!origins.has(origin))return reply({error:'Origin not allowed'},403);
 try{
 if(Number(req.headers.get('Content-Length')||0)>12000)return reply({error:'Request too large'},413);
 const raw=await req.text();if(raw.length>12000)return reply({error:'Request too large'},413);
 const b=JSON.parse(raw);const action=b.action;
 // IP addresses are transient inputs; persist only a keyed daily hash for throttling.
 const remote=req.headers.get('x-forwarded-for')?.split(',')[0].trim()||req.headers.get('cf-connecting-ip')||'unknown';
 const ip=await sign(new Date().toISOString().slice(0,10)+':'+remote);
 if(action==='challenge'){
  const {data,error}=await db.rpc('igd_take_quota',{k:'challenge:'+ip+':'+Math.floor(Date.now()/60000),lim:15,expiry:new Date(Date.now()+120000).toISOString()});
  if(error)throw error;if(!data)return reply({error:'Please wait a minute before trying again.'},429);
  const payload=btoa(JSON.stringify({exp:Date.now()+600000,nonce:crypto.randomUUID(),ip}));
  return reply({challenge:payload+'.'+await sign(payload),difficulty:3});
 }
 if(action==='submit'){
  const {data:settings,error:settingsError}=await db.from('igd_cms_settings').select('live_payload').eq('singleton',true).single();if(settingsError)throw settingsError;if(settings.live_payload.submissionsOpen===false)return reply({error:'Submissions are temporarily closed. Please check back later.'},403);
  if(b.website)return reply({error:'Submission rejected.'},400);
  if(b.consent!==true)return reply({error:'Please accept the privacy notice.'},400);
  const text=(k:string,max:number,required=true)=>{const v=typeof b[k]==='string'?b[k].trim():'';if((required&&!v)||v.length>max)throw new Error('invalid:'+k);return v;};
  const p={game:text('game',100),studio:text('studio',100),email:text('email',254),url:text('url',500),genre:text('genre',60),description:text('description',1500),release_status:text('release_status',40),trailer:text('trailer',500,false),press:text('press',500,false)};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))return reply({error:'Enter a valid email.'},400);
  if(!['In development','Demo available','Released'].includes(p.release_status))return reply({error:'Invalid release status.'},400);
  for(const v of [p.url,p.trailer,p.press])if(v){const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password||u.hostname==='localhost'||/^(127\.|10\.|192\.168\.|\[)/.test(u.hostname))return reply({error:'Use public HTTPS links.'},400);}
  const challenge=typeof b.challenge==='string'?b.challenge:'';if(challenge.length>1000)return reply({error:'Invalid challenge'},400);
  const [payload,sig]=challenge.split('.');if(!payload||!sig||sig!==await sign(payload))return reply({error:'Invalid challenge'},400);
  const c=JSON.parse(atob(payload));if(c.ip!==ip||c.exp<Date.now()||c.exp>Date.now()+600000)return reply({error:'Verification expired. Try again.'},400);
  if(!Number.isSafeInteger(b.proof)||b.proof<0||b.proof>10000000||!(await hash(challenge+':'+b.proof)).startsWith('000'))return reply({error:'Verification failed.'},400);
  const {data,error}=await db.rpc('igd_submit',{p,ip,challenge:await hash(challenge)});
  if(error){if(error.message.includes('rate_limit'))return reply({error:'Submission limit reached. Try again later or contact us on X.'},429);if(error.code==='23505')return reply({error:'Already submitted. Please do not send again.'},409);throw error;}
  return reply({id:data,saved:true},201);
 }
 if(action==='event'){
  const {data:liveGames,error:gamesError}=await db.from('igd_cms_documents').select('slug').eq('kind','game').eq('archived',false).not('live_payload','is',null);if(gamesError)throw gamesError;
  if(!allowedEvents.has(b.event)||!['all',...(liveGames||[]).map(g=>g.slug)].includes(b.slug))return reply({error:'Invalid event'},400);
  const {data,error}=await db.rpc('igd_record_event',{ip,ename:b.event,eslug:b.slug});if(error)throw error;return reply({accepted:!!data},data?200:429);
 }
 if(['admin_list','admin_update','admin_metrics','admin_export'].includes(action)){
  const token=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'';
  if(!token)return reply({error:'Sign in required'},401);
  const {data:{user},error:authError}=await db.auth.getUser(token);
  if(authError||!user?.email_confirmed_at||!user.email)return reply({error:'Sign in required'},401);
  const {data:reviewer}=await db.from('igd_reviewers').select('email').eq('email',user.email.toLowerCase()).maybeSingle();
  if(!reviewer)return reply({error:'Owner access required'},403);
  const {data:owner}=await db.from('igd_owner').select('user_id,email').eq('singleton',true).single();
  if(owner?.user_id!==user.id||owner.email!==user.email.toLowerCase())return reply({error:'Owner access required'},403);
  const part=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');const claims=JSON.parse(atob(part+'='.repeat((4-part.length%4)%4)));
  const {data:active}=await db.rpc('igd_cms_authorize',{p_user:user.id,p_session:claims.session_id});
  if(!active)return reply({error:'Session expired'},401);
  if(claims.aal!=='aal2'||!user.factors?.some(f=>f.status==='verified'&&f.factor_type==='totp'))return reply({error:'Two-factor verification required'},403);
  await db.rpc('igd_cleanup');
  if(action==='admin_update'){
   if(!/^[0-9a-f-]{36}$/.test(b.id)||!['new','reviewed','shortlisted','declined','archived'].includes(b.status)||typeof b.notes!=='string'||b.notes.length>3000)return reply({error:'Invalid update'},400);
   const {data,error}=await db.from('igd_submissions').update({status:b.status,notes:b.notes,updated_at:new Date().toISOString()}).eq('id',b.id).select('id').single();if(error)throw error;return reply({updated:data.id});
  }
  if(action==='admin_metrics'){const {data,error}=await db.from('igd_events').select('*').gte('day',new Date(Date.now()-30*86400000).toISOString().slice(0,10)).order('day',{ascending:false});if(error)throw error;return reply({events:data});}
  const limit=action==='admin_export'?1000:100;const {data,error}=await db.from('igd_submissions').select('*').order('created_at',{ascending:false}).limit(limit);if(error)throw error;return reply({submissions:data});
 }
 return reply({error:'Unknown action'},400);
 }catch(error){if(error instanceof SyntaxError||error instanceof TypeError||(error instanceof Error&&error.message.startsWith('invalid:')))return reply({error:'Please check the submitted fields.'},400);return reply({error:'Unable to process this request. Please try again later.'},503);}
}
Deno.serve(handler);
