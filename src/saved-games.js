const key='igd-saved-games-v1';
const buttons=[];
let saved=[];try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))saved=v.filter(x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x)).slice(0,200);}catch{}
function refresh(){for(const [b,slug] of buttons){const yes=saved.includes(slug);b.textContent=yes?'Saved ✓':'Save game';b.setAttribute('aria-pressed',String(yes));}for(const el of document.querySelectorAll('[data-saved-count]'))el.textContent=String(saved.length);for(const el of document.querySelectorAll('[data-saved-entry]'))el.hidden=!saved.includes(el.dataset.savedEntry);const empty=document.querySelector('[data-saved-empty]');if(empty)empty.hidden=saved.length>0;}
for(const a of document.querySelectorAll('a[data-save-slug]')){const slug=a.dataset.saveSlug;const b=document.createElement('button');b.type='button';b.className='button small secondary save-game';buttons.push([b,slug]);b.addEventListener('click',()=>{const next=saved.includes(slug)?saved.filter(x=>x!==slug):[...saved,slug].slice(0,200);try{localStorage.setItem(key,JSON.stringify(next));saved=next;refresh();}catch{b.textContent='Storage unavailable';}});a.after(b);}
refresh();
window.addEventListener('storage',e=>{if(e.key===key){try{const v=JSON.parse(e.newValue||'[]');saved=Array.isArray(v)?v.filter(x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x)).slice(0,200):[];refresh();}catch{}}});
