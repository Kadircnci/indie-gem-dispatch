import './saved-games.js';
import {matchesGame} from './discovery.mjs';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));
const form = document.querySelector('#game-form');
const link = document.querySelector('#link');
link?.addEventListener('input', () => link.setCustomValidity(''));
form?.addEventListener('submit', event => {
 event.preventDefault();
 let url; try { url = new URL(link.value); } catch { return; }
 if (!['https:', 'http:'].includes(url.protocol)) { link.setCustomValidity('Please use a public https:// or http:// game link.'); link.reportValidity(); return; }
 const game = form.elements.game.value.trim(); const pitch = form.elements.pitch.value.trim();
 if (!game || !pitch) { document.querySelector('#feedback').textContent = 'Please include a game name and description.'; document.querySelector('#result').hidden = false; return; }
 const extra = ['studio','email','genre','release','trailer','press'].map(key => form.elements[key]?.value.trim() ? `${key}: ${form.elements[key].value.trim()}` : '').filter(Boolean).join('\n');
 const message = `Hi Indie Gem Dispatch!\n\nGame: ${game}\n${pitch}\n\nGame / demo: ${url.href}\n${extra}`;
 document.querySelector('#message').value = message;
 document.querySelector('#post').href = 'https://x.com/messages/compose?recipient_id=2059724604457771010&text=' + encodeURIComponent(message);
 document.querySelector('#feedback').textContent = 'Nothing has been sent. Review your private message on X, then send it there. If X did not open, use the link below. If the text is missing, copy and paste it.';
 document.querySelector('#result').hidden = false;
 document.querySelector('#message').focus();
 window.open(document.querySelector('#post').href, '_blank', 'noopener,noreferrer');
 window.dispatchEvent(new Event('igd:dm-open')); 
});
document.querySelector('#copy')?.addEventListener('click', async () => {
 const field = document.querySelector('#message');
 try { await navigator.clipboard.writeText(field.value); document.querySelector('#feedback').textContent = 'Copied. Paste it into your private conversation with @IndieGemHQ on X.'; }
 catch { field.focus(); field.select(); document.querySelector('#feedback').textContent = 'Select and copy the message manually.'; }
});const search = document.querySelector('#search');
if(search){
 const controls={search,genre:document.querySelector('#genre'),platform:document.querySelector('#platform'),access:document.querySelector('#access'),status:document.querySelector('#state'),style:document.querySelector('#style'),sort:document.querySelector('#sort')};
 const list=document.querySelector('#game-list'),cards=[...list.children];
 const params=new URLSearchParams(location.search);for(const [key,input] of Object.entries(controls)){const value=params.get(key);if(value!==null&&(!input.options||[...input.options].some(o=>o.value===value)))input.value=value;}
 const update=()=>{const filters=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value]));let count=0;
 cards.sort((a,b)=>filters.sort==='release'?b.dataset.release.localeCompare(a.dataset.release):a.dataset.title.localeCompare(b.dataset.title)).forEach(card=>{card.hidden=!matchesGame({title:card.dataset.title,genre:card.dataset.genres.split(','),platform:card.dataset.platforms.split(','),style:card.dataset.style.split(','),access:card.dataset.access,status:card.dataset.status},filters);if(!card.hidden)count++;list.append(card);});
 document.querySelector('#count').textContent=`${count} game${count===1?'':'s'}`;document.querySelector('#no-games').hidden=count!==0;
 const query=new URLSearchParams();for(const [key,value]of Object.entries(filters))if(value&&!(key==='sort'&&value==='title'))query.set(key,value);history.replaceState(null,'',location.pathname+(query.size?'?'+query:''));};
 Object.values(controls).forEach(input=>input.addEventListener('input',update));document.querySelector('#reset-filters').onclick=()=>{for(const [key,input]of Object.entries(controls))input.value=key==='sort'?'title':'';update();};update();
}

document.querySelector('#game-form button[type=submit]')?.addEventListener('click',()=>{['studio','email','genre'].forEach(name=>{if(form.elements[name])form.elements[name].required=false;});});

// Page-local appearance preference; no server request or tracking event.
const themeButtons=[...document.querySelectorAll('[data-theme-toggle]')];
function applyTheme(dark){
 document.documentElement.classList.toggle('dark',dark);
 document.documentElement.dataset.theme=dark?'dark':'light';
 themeButtons.forEach(button=>{button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');button.title=dark?'Switch to light theme':'Switch to dark theme';});
}
applyTheme(document.documentElement.classList.contains('dark'));
themeButtons.forEach(button=>button.addEventListener('click',()=>{const dark=!document.documentElement.classList.contains('dark');applyTheme(dark);try{localStorage.setItem('igd-theme',dark?'dark':'light')}catch{}}));
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
systemTheme.addEventListener('change',event=>{let choice;try{choice=localStorage.getItem('igd-theme')}catch{}if(!['light','dark'].includes(choice))applyTheme(event.matches);});
window.addEventListener('storage',event=>{if(event.key==='igd-theme')applyTheme(event.newValue==='dark'||(!event.newValue&&systemTheme.matches));});
document.querySelectorAll('[data-copy-url]').forEach(button=>button.addEventListener('click',async()=>{const status=document.querySelector('.copy-status');try{await navigator.clipboard.writeText(button.dataset.copyUrl);status.textContent='Article link copied.';}catch{status.textContent='Copy this link: '+button.dataset.copyUrl;}}));
