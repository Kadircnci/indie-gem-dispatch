export function contentErrors(kind,p,{publish=false,gameSlugs=[],hasArtwork=false}={}){
 const errors=[];const text=(key,max,required=true)=>{if(!required&&(p[key]===undefined||p[key]===null||p[key]===''))return;if(typeof p[key]!=='string'||(required&&!p[key].trim())||p[key].length>max)errors.push(`${key}: ${required?'required, ':''}maximum ${max} characters`);};
 const url=(key,required=true,local=false)=>{if(!p[key]&&!required)return;try{const v=p[key];if(local&&typeof v==='string'&&/^\/assets\/[a-zA-Z0-9/_.-]+$/.test(v))return;const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password||u.hostname==='localhost'||/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/.test(u.hostname))throw Error();}catch{errors.push(`${key}: use a public HTTPS URL${local?' or /assets/ image':''}`);}};
 const arr=(key,max=12)=>{if(!Array.isArray(p[key])||!p[key].length||p[key].length>max||p[key].some(x=>typeof x!=='string'||!x.trim()||x.length>200))errors.push(`${key}: enter 1–${max} items`);};
 const date=(key,allowFuture=false)=>{if(typeof p[key]!=='string'||!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(p[key])||!Number.isFinite(Date.parse(p[key])))errors.push(`${key}: invalid date`);else if(publish&&!allowFuture&&Date.parse(p[key])>Date.now())errors.push(`${key}: cannot publish a future date`);};
 if(!['game','news','guide'].includes(kind)||!p||typeof p!=='object'||Array.isArray(p))return ['Invalid document'];
 const common=['slug','title','description','disclosure','sponsored'];
 const allowed=new Set([...common,...(kind==='game'?['developer','publisher','genres','platforms','releaseDate','status','demo','overview','store','source','verified','screenshots','trailer','access','releaseState','playStyles','cardImage','cardImageAlt']:['author','published','updated','sections','image','imageAlt',...(kind==='news'?['game','source','sourceDate','homeTitle','draft']:['category','relatedGames','sources'])])]);
 if(Object.keys(p).some(k=>!allowed.has(k)))errors.push('Unsupported document fields');
 if(p.sponsored!==undefined&&typeof p.sponsored!=='boolean')errors.push('sponsored: use true or false');
 if(publish&&p.sponsored&&!p.disclosure?.trim())errors.push('Add a sponsorship disclosure before publishing');
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)||p.slug.length>120)errors.push('slug: use lowercase words separated by hyphens');
 text('title',180);text('description',500);if(JSON.stringify(p).length>55000)errors.push('Document is too large');
 if(kind==='game'){
  text('developer',120);text('publisher',120,false);arr('genres');arr('platforms');if(!Array.isArray(p.overview)||!p.overview.length||p.overview.length>20||p.overview.some(v=>typeof v!=='string'||!v.trim()||v.length>5000))errors.push('overview: enter 1–20 paragraphs');text('status',100);url('store');url('source');date('verified');
  if(!['Free game','Free demo','Paid game','Unconfirmed'].includes(p.access))errors.push('Choose a valid access type');if(!['Released','Upcoming','Unconfirmed'].includes(p.releaseState))errors.push('Choose a valid release status');
  if(![true,false,null].includes(p.demo))errors.push('demo: choose available, not listed or unconfirmed');if(p.releaseDate)date('releaseDate',p.releaseState==='Upcoming');
  if(!Array.isArray(p.screenshots)||p.screenshots.length>12)errors.push('screenshots: maximum 12 URLs');else for(const v of p.screenshots){const q={...p,image:v};try{const u=new URL(q.image);if(u.protocol!=='https:')throw Error();}catch{errors.push('Invalid screenshot URL');}}
  url('cardImage',false,true);if(p.cardImage)text('cardImageAlt',200);if(publish&&!p.cardImage&&!hasArtwork)errors.push('Add a cover image and its alt text before publishing');if(p.trailer)url('trailer');
 }else{
  text('author',120);date('published');date('updated');if(!Array.isArray(p.sections)||!p.sections.length||p.sections.length>30)errors.push('Add 1–30 article sections');else for(const s of p.sections){if(!s||typeof s.heading!=='string'||!s.heading.trim()||s.heading.length>200||!Array.isArray(s.paragraphs)||!s.paragraphs.length||s.paragraphs.length>25||s.paragraphs.some(t=>typeof t!=='string'||!t.trim()||t.length>5000))errors.push('Each section needs a heading and plain-text paragraphs (maximum 5,000 characters each)');}
  url('image',false,true);if(p.image)text('imageAlt',200);
  if(kind==='news'){url('source');date('sourceDate');if(!gameSlugs.includes(p.game))errors.push('Select an existing game');}
  if(kind==='guide'){text('category',80);if(p.relatedGames?.some(slug=>!gameSlugs.includes(slug)))errors.push('A related game is missing');if(p.sources?.some(v=>{try{return new URL(v).protocol!=='https:'}catch{return true}}))errors.push('Sources must be HTTPS links');}
 }
 if(p.disclosure)text('disclosure',2000);return [...new Set(errors)];
}
export function settingsErrors(p,slugs){const e=[];for(const [k,max]of [['tagline',110],['homeHeading',100],['siteDescription',320]])if(typeof p[k]!=='string'||!p[k].trim()||p[k].length>max)e.push(`Check ${k} (maximum ${max} characters)`);if(typeof p.submissionsOpen!=='boolean')e.push('Invalid submission setting');if(!Array.isArray(p.featuredGameSlugs)||p.featuredGameSlugs.length>12||p.featuredGameSlugs.some(s=>!slugs.includes(s)))e.push('Featured games must exist');return e;}
