const base='https://indiegemdispatch.com';
// Uploaded media already has an absolute HTTPS URL; local assets need the site origin.
export const absoluteUrl=value=>new URL(value,base).href;
export const optimizedImage=value=>value==='/assets/petaldoku.png'?'/assets/petaldoku.webp':value;
export function newsImage(article,art){return absoluteUrl(optimizedImage(article.image||art.articleImage||art.src));}
export function sitemapEntry(path,schema){
 const modified=['Article','NewsArticle'].includes(schema?.['@type'])?schema.dateModified:null;
 return `<url><loc>${base}${path}</loc>${modified&&Number.isFinite(Date.parse(modified))?`<lastmod>${new Date(modified).toISOString()}</lastmod>`:''}</url>`;
}
