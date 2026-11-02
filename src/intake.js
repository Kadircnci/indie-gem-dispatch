const ENDPOINT='https://imhypkmujeozkqzredsa.supabase.co/functions/v1/intake';
const key='sb_publishable_LnZ7WRY5ufSxUivembxmwA_tRYqzCT3';
export async function api(body,token){
 const response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});
 const data=await response.json();if(!response.ok)throw Error(data.error||'Please try again later.');return data;
}
export async function proof(){
 const {challenge}=await api({action:'challenge'});const enc=new TextEncoder();
 for(let n=0;n<10000000;n++){
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(challenge+':'+n)));
  if(hash[0]===0&&hash[1]<16)return {challenge,proof:n};
  if(n%100===0)await new Promise(resolve=>setTimeout(resolve,0));
 }throw Error('Verification could not finish. Please retry.');
}
export function track(event,slug='all'){
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
 if(location.hostname!=='indiegemdispatch.com')return;
 api({action:'event',event,slug}).catch(()=>{});
}
const secure=document.querySelector('#secure-submit');
if(secure){
 secure.addEventListener('click',async()=>{
  const form=document.querySelector('#game-form'),feedback=document.querySelector('#save-feedback');
  const value=name=>form.elements[name]?.value.trim()||'';
  ['studio','email','genre'].forEach(name=>form.elements[name].required=true);
  if(!form.reportValidity())return;
  if(!form.elements.consent.checked){feedback.textContent='Please accept the privacy notice to save your submission.';return;}
  secure.disabled=true;feedback.textContent='Checking and saving your submission…';
  try{
   const verification=await proof();
   const data=await api({action:'submit',...verification,game:value('game'),studio:value('studio'),email:value('email'),url:value('link'),genre:value('genre'),description:value('pitch'),release_status:value('release'),trailer:value('trailer'),press:value('press'),website:value('website'),consent:true});
   feedback.textContent=`Saved privately. Reference: ${data.id}. Our editor will review your submission; this does not guarantee coverage.`;
   secure.textContent='Submission saved';secure.dataset.saved='true';
   window.dispatchEvent(new Event('igd:submission-saved'));
  }catch(error){feedback.textContent=error.message;secure.disabled=false;}
 });
}
document.querySelectorAll('[data-outbound]').forEach(link=>link.addEventListener('click',()=>track('store_click',link.dataset.outbound)));
const slug=location.pathname.match(/^\/games\/(fofumia|petaldoku|pizzapocalypse-a-slice-of-hope|faraway-galaxy)\/?$/)?.[1];if(slug)track('game_view',slug);
window.addEventListener('igd:dm-open',()=>track('dm_open')); 
