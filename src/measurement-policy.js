export const consentKey='igd-analytics-consent-v1';
export function mayMeasure({choice,doNotTrack,globalPrivacyControl,hostname,pathname}){
 return choice==='granted'&&doNotTrack!=='1'&&globalPrivacyControl!==true&&hostname==='indiegemdispatch.com'&&!/^\/admin(?:\/|$)/.test(pathname);
}
export function safeReferrer(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.origin+'/':'';}catch{return '';}}
export function articleIdentity(path){const m=path.match(/^\/(news|dispatch)\/([a-z0-9-]+)\/?$/);return m?{content_type:m[1]==='news'?'news':'guide',content_id:m[2]}:null;}
export function storeIdentity(element){const slug=element?.dataset?.outbound;if(!/^[a-z0-9-]+$/.test(slug||''))return null;try{const u=new URL(element.href);if(u.protocol!=='https:')return null;return {game_slug:slug,store_host:u.hostname};}catch{return null;}}
