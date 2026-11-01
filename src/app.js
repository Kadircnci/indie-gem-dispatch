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
 const genre=document.querySelector('#genre'),platform=document.querySelector('#platform'),sort=document.querySelector('#sort'),list=document.querySelector('#game-list');
 const cards=[...list.children];
 const update=()=>{let count=0;cards.sort((a,b)=>sort.value==='release'?b.dataset.release.localeCompare(a.dataset.release):a.dataset.title.localeCompare(b.dataset.title)).forEach(card=>{card.hidden=!(card.dataset.title.includes(search.value.trim().toLowerCase())&&(!genre.value||card.dataset.genres.split(',').includes(genre.value))&&(!platform.value||card.dataset.platforms.split(',').includes(platform.value)));if(!card.hidden)count++;list.append(card);});document.querySelector('#count').textContent=`${count} game${count===1?'':'s'}`;document.querySelector('#no-games').hidden=count!==0;};
 [search,genre,platform,sort].forEach(el=>el.addEventListener('input',update));
}

document.querySelector('#game-form button[type=submit]')?.addEventListener('click',()=>{['studio','email','genre'].forEach(name=>{if(form.elements[name])form.elements[name].required=false;});});
