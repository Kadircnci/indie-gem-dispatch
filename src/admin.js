import {createClient} from '@supabase/supabase-js';
import {api} from './intake.js';
const sb=createClient('https://imhypkmujeozkqzredsa.supabase.co','sb_publishable_LnZ7WRY5ufSxUivembxmwA_tRYqzCT3',{auth:{persistSession:true,storage:sessionStorage,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
const status=document.querySelector('#admin-status'),login=document.querySelector('#admin-login'),panel=document.querySelector('#admin-panel');
let rows=[];
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
const token=async()=>{const {data:{session}}=await sb.auth.getSession();return session?.access_token;};
async function refresh(){
 const access=await token();if(!access){panel.hidden=true;login.hidden=false;return;}
 try{
 const data=await api({action:'admin_list'},access);rows=data.submissions;panel.hidden=false;login.hidden=true;render();
 const metrics=await api({action:'admin_metrics'},access);const totals={};for(const e of metrics.events)totals[e.event]=(totals[e.event]||0)+e.n;
 document.querySelector('#metrics').textContent=Object.entries(totals).map(([k,v])=>`${k.replaceAll('_',' ')}: ${v}`).join(' · ')||'No events recorded yet.';
 status.textContent='Signed in. Private editorial inbox.';
 }catch(error){panel.hidden=true;login.hidden=false;status.textContent=error.message;}
}
function render(){
 const list=document.querySelector('#submissions');list.replaceChildren();
 const filter=document.querySelector('#review-filter').value;
 for(const row of rows.filter(r=>!filter||r.status===filter)){
  const card=el('article','');card.className='story';card.append(el('h2',row.game),el('p',`${row.studio} · ${row.email} · ${row.created_at.slice(0,10)}`),el('p',row.description));
  const meta=el('p',`${row.genre} · ${row.release_status}`);card.append(meta);
  for(const [label,url]of [['Official game',row.url],['Trailer',row.trailer],['Press kit',row.press]])if(url){try{if(new URL(url).protocol!=='https:')continue;}catch{continue;}const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='text-link';card.append(a,el('br',''));}
  const select=el('select','');select.setAttribute('aria-label',`Status for ${row.game}`);for(const v of ['new','reviewed','shortlisted','declined','archived']){const o=el('option',v);o.value=v;select.append(o);}select.value=row.status;
  const notes=el('textarea',row.notes);notes.maxLength=3000;notes.setAttribute('aria-label',`Private notes for ${row.game}`);
  const save=el('button','Save review');save.className='button small';save.onclick=async()=>{save.disabled=true;try{await api({action:'admin_update',id:row.id,status:select.value,notes:notes.value},await token());status.textContent='Review saved. No game has been published.';await refresh();}catch(error){status.textContent=error.message;}finally{save.disabled=false;}};
  card.append(el('p','Review status'),select,el('p','Private notes'),notes,save);list.append(card);
 }
 if(!list.children.length)list.append(el('p','No submissions in this view.'));
}
login.addEventListener('submit',async e=>{e.preventDefault();status.textContent='Sending sign-in email…';const email=document.querySelector('#admin-email').value.trim();const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:'https://indiegemdispatch.com/admin',shouldCreateUser:true}});status.textContent=error?error.message:'Check your email and open the sign-in link on this device. Only approved reviewers can access the inbox.';});
document.querySelector('#signout').onclick=async()=>{await sb.auth.signOut();rows=[];document.querySelector('#submissions').replaceChildren();document.querySelector('#metrics').textContent='';await refresh();status.textContent='Signed out.';};
document.querySelector('#refresh').onclick=refresh;
document.querySelector('#review-filter').onchange=render;
document.querySelector('#export').onclick=async()=>{try{const data=await api({action:'admin_export'},await token());const url=URL.createObjectURL(new Blob([JSON.stringify(data.submissions,null,2)],{type:'application/json'}));const a=el('a','');a.href=url;a.download='private-submissions.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(error){status.textContent=error.message;}};
sb.auth.onAuthStateChange(()=>setTimeout(refresh,0));
refresh();
