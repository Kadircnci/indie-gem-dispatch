// Trailer manifests and the cross-browser HLS adapter load only on interaction.
const sessions=new Map();
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-load-trailer]');if(!button)return;
 const figure=button.closest('figure'),video=figure.querySelector('video'),status=figure.querySelector('[data-video-status]');
 button.disabled=true;status.textContent=' Loading trailer…';
 const fail=()=>{status.textContent=' Trailer unavailable here. Use the Watch on Steam link.';button.disabled=false;button.hidden=false;button.textContent='Retry trailer';sessions.get(video)?.destroy();sessions.delete(video);video.removeAttribute('src');video.load();};
 try{
  if(video.dataset.mp4)video.src=video.dataset.mp4;
  else if(video.canPlayType('application/vnd.apple.mpegurl'))video.src=video.dataset.hls;
  else{const {default:Hls}=await import('hls.js');if(!Hls.isSupported())throw Error();const hls=new Hls({maxBufferLength:20,maxMaxBufferLength:30,startLevel:0});sessions.set(video,hls);hls.on(Hls.Events.ERROR,(_e,data)=>{if(data.fatal)fail();});hls.loadSource(video.dataset.hls);hls.attachMedia(video);}
  video.addEventListener('error',fail,{once:true});video.addEventListener('playing',()=>{status.textContent='';button.hidden=true;},{once:true});
  try{await video.play();}catch{if(!status.textContent.includes('unavailable')){status.textContent=' Use the video controls to start playback.';button.hidden=true;}}
 }catch{fail();}
});
window.addEventListener('pagehide',()=>{for(const hls of sessions.values())hls.destroy();sessions.clear();});
