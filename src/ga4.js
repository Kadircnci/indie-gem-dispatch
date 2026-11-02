import config from '../content/measurement.json';
import {consentKey,mayMeasure,safeReferrer,articleIdentity,storeIdentity} from './measurement-policy.js';
let started=false,choice=null,sentRead=false,saved=false,visibleSeconds=0,lastTick=performance.now();
const blocked=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
const allowed=()=>mayMeasure({choice,doNotTrack:navigator.doNotTrack,globalPrivacyControl:navigator.globalPrivacyControl,hostname:location.hostname,pathname:location.pathname});
try{choice=JSON.parse(localStorage.getItem(consentKey)||'null')?.value||null;}catch{}
const send=(name,params={})=>{if(started&&allowed())window.gtag('event',name,{send_to:config.measurementId,...params});};
function start(){
 if(started||!allowed())return;started=true;
 window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
 window['ga-disable-'+config.measurementId]=false;
 window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 window.gtag('js',new Date());
 window.gtag('config',config.measurementId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,page_location:config.siteOrigin+location.pathname,page_referrer:safeReferrer(document.referrer),page_title:document.title});
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+config.measurementId;document.head.append(script);
 send('page_view');lastTick=performance.now();
}
function preferences(){
 let dialog=document.querySelector('#analytics-preferences');
 if(!dialog){
  dialog=document.createElement('section');dialog.id='analytics-preferences';dialog.className='analytics-preferences';dialog.setAttribute('role','region');dialog.setAttribute('aria-label','Optional analytics');
  dialog.innerHTML='<div><strong>Help improve the Dispatch</strong><p>Allow optional Google Analytics cookies to help us understand reading and game discovery? <a href="/privacy">Privacy details</a></p><p data-consent-note hidden>Your browser privacy signal disables optional analytics.</p></div><div class="analytics-choices"><button type="button" data-consent="denied">Decline</button><button type="button" data-consent="granted">Accept analytics</button></div>';
  document.body.append(dialog);
  dialog.addEventListener('click',e=>{const value=e.target.closest('[data-consent]')?.dataset.consent;if(!value)return;choice=value;try{localStorage.setItem(consentKey,JSON.stringify({value,at:new Date().toISOString()}));}catch{choice='denied';}dialog.hidden=true;if(choice==='granted'&&!blocked()){if(started)location.reload();else start();}else{
   window['ga-disable-'+config.measurementId]=true;
   for(const item of document.cookie.split(';')){const name=item.trim().split('=')[0];if(!/^_ga(?:_|$)/.test(name))continue;for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')+'; SameSite=Lax; Secure';}
   if(started)location.reload();
  }});
 }
 dialog.hidden=false;dialog.querySelector('[data-consent="granted"]').disabled=blocked();dialog.querySelector('[data-consent-note]').hidden=!blocked();
}
if(location.hostname==='indiegemdispatch.com'&&!/^\/admin(?:\/|$)/.test(location.pathname)){
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-analytics-preferences]')){e.preventDefault();preferences();return;}
  const target=e.target.closest('[data-outbound]');const identity=storeIdentity(target);if(identity)send('game_store_click',identity);
 });
 window.addEventListener('igd:submission-saved',()=>{if(saved)return;saved=true;send('generate_lead',{submission_type:'indie_game'});});
 const article=articleIdentity(location.pathname);
 if(article)setInterval(()=>{
  const now=performance.now(),elapsed=Math.min((now-lastTick)/1000,2);lastTick=now;
  if(!allowed()||!started||document.visibilityState!=='visible')return;visibleSeconds+=elapsed;
  const body=document.querySelector('.article-body')||document.querySelector('main article');if(!body)return;
  const rect=body.getBoundingClientRect();const progress=(innerHeight-rect.top)/Math.max(rect.height,1);
  if(!sentRead&&visibleSeconds>=30&&progress>=0.9){sentRead=true;send('article_read',{...article,engagement_time_msec:Math.round(visibleSeconds*1000),percent_scrolled:90});}
 },1000);
 if(choice==='granted')start();else if(!choice&&!blocked())preferences();
}
