import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {contentErrors,settingsErrors} from './content-validation.mjs';
const url=Deno.env.get('SUPABASE_URL')!;
const secret=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const origins=new Set(['https://indiegemdispatch.com','https://www.indiegemdispatch.com']);
const enc=new TextEncoder();
const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
const keyed=async(s:string)=>[...new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(s)))].map(n=>n.toString(16).padStart(2,'0')).join('');
const check=(r:any)=>{if(r.error)throw r.error;return r.data;};
const decode=(t:string)=>{const s=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(s+'='.repeat((4-s.length%4)%4)));};
async function readLimited(req:Request,max:number){const reader=req.body?.getReader();if(!reader)return new Uint8Array();const parts:Uint8Array[]=[];let n=0;for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();throw Error('body_limit');}parts.push(value);}const out=new Uint8Array(n);let i=0;for(const p of parts){out.set(p,i);i+=p.length;}return out;}
async function deploy(revision:string){
 const hook=check(await db.rpc('igd_cms_deploy_hook'));
 const run=check(await db.from('igd_cms_publish_runs').insert({revision}).select('id').single());
 if(!hook||!/^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\/prj_qWcn9r0RkRB43RQ65xf82vycgMU2\//.test(hook)){await db.from('igd_cms_publish_runs').update({state:'failed',error:'Publishing connection is not configured'}).eq('id',run.id);return {requested:false,run:run.id};}
 try{const response=await fetch(hook,{method:'POST',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error();const body=await response.json();await db.from('igd_cms_publish_runs').update({state:'requested',job_id:body.job?.id||null}).eq('id',run.id);return {requested:true,run:run.id};}catch{await db.from('igd_cms_publish_runs').update({state:'failed',error:'Build request failed; use Retry publish'}).eq('id',run.id);return {requested:false,run:run.id};}
}
export async function handler(req:Request):Promise<Response>{
 const origin=req.headers.get('origin')||'';const h={'Access-Control-Allow-Origin':origins.has(origin)?origin:'https://indiegemdispatch.com','Vary':'Origin','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};
 const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:h});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:h});
 if(origin&&!origins.has(origin))return reply({error:'Origin not allowed'},403);
 if(req.method==='GET'&&new URL(req.url).searchParams.get('view')==='published'){try{const row=check(await db.from('igd_public_snapshot').select('revision,data,published_at').eq('singleton',true).single());return reply(row);}catch{return reply({error:'Published content unavailable'},503);}}
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
 const multipart=req.headers.get('content-type')?.startsWith('multipart/form-data');
 let b:any={};
 if(!multipart){const raw=await readLimited(req,70000);b=JSON.parse(new TextDecoder().decode(raw));if(!b||typeof b!=='object'||Array.isArray(b))return reply({error:'Invalid request'},400);}
 if(b.action==='login'){
  const remote=req.headers.get('x-forwarded-for')?.split(',')[0].trim()||'unknown';const ip=await keyed(new Date().toISOString().slice(0,10)+':'+remote);
  const quota=check(await db.rpc('igd_take_quota',{k:'cms-login:'+ip+':'+Math.floor(Date.now()/3600000),lim:6,expiry:new Date(Date.now()+7200000).toISOString()}));
  if(!quota)return reply({error:'Please wait before requesting another sign-in link.'},429);
  const owner=check(await db.from('igd_owner').select('email').eq('singleton',true).single());
  if(typeof b.email==='string'&&b.email.trim().toLowerCase()===owner.email)await db.auth.signInWithOtp({email:owner.email,options:{shouldCreateUser:false,emailRedirectTo:'https://indiegemdispatch.com/admin'}});
  return reply({sent:true});
 }
 const token=req.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/)?.[1];if(!token)return reply({error:'Sign in required'},401);
 const {data:{user},error}=await db.auth.getUser(token);if(error||!user?.email_confirmed_at)return reply({error:'Sign in required'},401);
 const claims=decode(token);if(claims.sub!==user.id||claims.iss!==url+'/auth/v1'||claims.aud!=='authenticated'||claims.exp*1000<=Date.now())return reply({error:'Sign in required'},401);
 const owner=check(await db.from('igd_owner').select('user_id,email').eq('singleton',true).single());
 if(owner.user_id!==user.id||owner.email!==user.email?.toLowerCase())return reply({error:'Owner access required'},403);
 const active=check(await db.rpc('igd_cms_authorize',{p_user:user.id,p_session:claims.session_id}));if(!active)return reply({error:'Session expired. Sign in again.'},401);
 const verified=user.factors?.some((f:any)=>f.status==='verified'&&f.factor_type==='totp');
 const mfa=claims.aal==='aal2'&&verified;
 if(b.action==='session')return reply({owner:{email:owner.email,id:user.id},mfa:!!mfa,enrolled:!!verified});
 if(!mfa)return reply({error:'Complete two-factor verification to open the editorial desk.',code:'mfa_required'},403);
 const quota=check(await db.rpc('igd_take_quota',{k:'cms:'+user.id+':'+Math.floor(Date.now()/60000),lim:120,expiry:new Date(Date.now()+120000).toISOString()}));if(!quota)return reply({error:'Too many requests. Please wait a minute.'},429);
 if(multipart){
  const raw=await readLimited(req,3400000);const form=await new Response(raw,{headers:{'content-type':req.headers.get('content-type')!}}).formData();
  const file=form.get('file'),alt=String(form.get('alt')||'').trim(),credit=String(form.get('credit')||'').trim();
  if(!(file instanceof File)||!alt||alt.length>200||!credit||credit.length>200||form.get('rights')!=='yes'||file.size<16||file.size>3145728)return reply({error:'Choose a JPG, PNG or WebP under 3 MB, add alt text and credit, and confirm usage rights.'},400);
  const bytes=new Uint8Array(await file.arrayBuffer());const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;const png=[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);const webp=new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
  const mime=jpeg?'image/jpeg':png?'image/png':webp?'image/webp':null;if(!mime||mime!==file.type)return reply({error:'Unsupported image contents. SVG and document uploads are not accepted.'},400);
  const path=new Date().toISOString().slice(0,7)+'/'+crypto.randomUUID()+'.'+(jpeg?'jpg':png?'png':'webp');
  check(await db.storage.from('editorial-media').upload(path,bytes,{contentType:mime,upsert:false}));const publicUrl=db.storage.from('editorial-media').getPublicUrl(path).data.publicUrl;
  const media=check(await db.from('igd_cms_media').insert({path,url:publicUrl,alt,credit,bytes:file.size,mime,actor:user.id}).select('*').single());
  check(await db.from('igd_cms_audit').insert({actor:user.id,action:'media_upload',target:media.id,detail:{bytes:file.size}}));return reply({media},201);
 }
 if(b.action==='overview'){
  const docs=check(await db.from('igd_cms_documents').select('id,kind,slug,payload,live_payload,version,archived,updated_at,published_at').order('updated_at',{ascending:false}));
  const settings=check(await db.from('igd_cms_settings').select('payload,live_payload,version').eq('singleton',true).single());
  const snapshot=check(await db.from('igd_public_snapshot').select('revision,published_at,data').eq('singleton',true).single());
  const events=check(await db.from('igd_events').select('*').gte('day',new Date(Date.now()-30*86400000).toISOString().slice(0,10)).order('day',{ascending:false}));
  const submissions=check(await db.from('igd_submissions').select('*').order('created_at',{ascending:false}).limit(100));
  const runs=check(await db.from('igd_cms_publish_runs').select('*').order('created_at',{ascending:false}).limit(10));
  let live=null;try{const r=await fetch('https://indiegemdispatch.com/cms-version.json?check='+Date.now(),{signal:AbortSignal.timeout(4000)});if(r.ok)live=await r.json();}catch{}
  return reply({documents:docs,settings,snapshot,events,submissions,runs,live,publishingConnected:!!check(await db.rpc('igd_cms_deploy_hook'))});
 }
 if(b.action==='revisions'){if(!/^[0-9a-f-]{36}$/.test(b.id))return reply({error:'Invalid document'},400);return reply({revisions:check(await db.from('igd_cms_revisions').select('*').eq('document_id',b.id).order('id',{ascending:false}).limit(50))});}
 if(b.action==='audit')return reply({audit:check(await db.from('igd_cms_audit').select('*').order('id',{ascending:false}).limit(200))});
 if(b.action==='media')return reply({media:check(await db.from('igd_cms_media').select('*').order('created_at',{ascending:false}).limit(200))});
 if(b.action==='export')return reply({backup:{version:1,exportedAt:new Date().toISOString(),documents:check(await db.from('igd_cms_documents').select('*')),settings:check(await db.from('igd_cms_settings').select('payload,live_payload,assets,version').single()),media:check(await db.from('igd_cms_media').select('*'))}});
 if(b.action==='submission_export')return reply({submissions:check(await db.from('igd_submissions').select('*').order('created_at',{ascending:false}).limit(1000))});
 if(b.action==='submission_update'){
  if(!/^[0-9a-f-]{36}$/.test(b.id)||!['new','reviewed','shortlisted','declined','archived'].includes(b.status)||typeof b.notes!=='string'||b.notes.length>3000)return reply({error:'Invalid review'},400);
  const row=check(await db.from('igd_submissions').update({status:b.status,notes:b.notes,updated_at:new Date().toISOString()}).eq('id',b.id).select('id').single());check(await db.from('igd_cms_audit').insert({actor:user.id,action:'submission_update',target:row.id,detail:{status:b.status}}));return reply({updated:row.id});
 }
 if(b.action==='retry_publish'){const s=check(await db.from('igd_public_snapshot').select('revision').single());return reply(await deploy(s.revision));}
 const docs=check(await db.from('igd_cms_documents').select('*'));const slugs=docs.filter((d:any)=>d.kind==='game'&&!d.archived).map((d:any)=>d.slug);
 if(b.action==='settings_save'||b.action==='settings_publish'){
  const p=b.action==='settings_save'?b.payload:check(await db.from('igd_cms_settings').select('payload').single()).payload;const errors=settingsErrors(p,slugs);if(errors.length)return reply({error:errors.join('; ')},400);
  const result=check(await db.rpc('igd_cms_command',{command:b.action,args:{payload:p,version:b.version},actor:user.id}));if(result.revision)return reply({...result,deployment:await deploy(result.revision)});return reply(result);
 }
 if(['save','restore','publish','unpublish','archive'].includes(b.action)){
  const row=b.id?docs.find((d:any)=>d.id===b.id):null;if(b.id&&!row)return reply({error:'Document not found'},404);
  let p=b.payload;if(b.action==='restore'){const rev=check(await db.from('igd_cms_revisions').select('payload').eq('id',b.revisionId).eq('document_id',b.id).single());p=rev.payload;}
  const kind=row?.kind||b.kind;const candidate=['save','restore'].includes(b.action)?p:row.payload;
  if(['save','restore','publish'].includes(b.action)){
   const assets=check(await db.from('igd_cms_settings').select('assets').single()).assets;
   const errors=contentErrors(kind,candidate,{publish:b.action==='publish',gameSlugs:b.action==='publish'?docs.filter((d:any)=>d.kind==='game'&&d.live_payload&&!d.archived).map((d:any)=>d.slug):slugs,hasArtwork:!!assets[candidate?.slug]});
   if(errors.length)return reply({error:errors.join('; ')},400);
   if(b.action==='publish'&&b.confirmSource!==true)return reply({error:'Confirm that sources, artwork rights and disclosures have been checked.'},400);
   if(row&&row.slug!==candidate.slug)return reply({error:'Existing slugs cannot be changed; keep published URLs stable.'},400);
  }
  if(b.action==='unpublish'&&kind==='game'&&docs.some((d:any)=>d.live_payload&&!d.archived&&(d.live_payload.game===row.slug||d.live_payload.relatedGames?.includes(row.slug))))return reply({error:'This game is referenced by a published article. Update or unpublish those articles first.'},409);
  if(b.action==='publish'&&kind==='news'&&!candidate.disclosure?.trim()&&docs.find((d:any)=>d.kind==='game'&&d.slug===candidate.game)?.payload?.disclosure)return reply({error:'This game is affiliated. Add the affiliation disclosure before publishing.'},400);
  const result=check(await db.rpc('igd_cms_command',{command:b.action==='restore'?'save':b.action,args:{id:b.id||null,kind,slug:candidate?.slug||row.slug,payload:candidate,version:b.version},actor:user.id}));
  if(result.revision)return reply({...result,deployment:await deploy(result.revision)});return reply(result);
 }
 return reply({error:'Unknown action'},400);
 }catch(e:any){if(e.message==='body_limit')return reply({error:'Request too large'},413);if(e.message?.includes('game_is_referenced')||e.message?.includes('game_not_published'))return reply({error:'A published article depends on this game. Check the game and article publication states.'},409);if(e.message?.includes('revision_conflict'))return reply({error:'This item changed in another tab. Refresh before saving.'},409);if(e.message?.includes('unpublish_first'))return reply({error:'Unpublish the item before archiving it.'},409);if(e.code==='23505')return reply({error:'This slug is already in use.'},409);if(e instanceof SyntaxError||e instanceof TypeError)return reply({error:'Invalid request'},400);return reply({error:'Unable to complete the request. Refresh and try again.'},503);}
}
Deno.serve(handler);
