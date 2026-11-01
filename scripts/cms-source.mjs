const endpoint='https://imhypkmujeozkqzredsa.supabase.co/functions/v1/cms?view=published';
export async function loadPublished(){
 if(process.env.CMS_SOURCE==='local')return null;
 const response=await fetch(endpoint,{signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});
 if(!response.ok)throw Error('Published CMS snapshot unavailable; leaving the existing deployment in place.');
 const snapshot=await response.json();if(!snapshot.revision||!Array.isArray(snapshot.data?.games)||!Array.isArray(snapshot.data?.news)||!Array.isArray(snapshot.data?.articles)||!snapshot.data?.artwork)throw Error('Invalid CMS snapshot');
 return snapshot;
}
