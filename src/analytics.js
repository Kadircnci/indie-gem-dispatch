import {inject} from '@vercel/analytics';
import {injectSpeedInsights} from '@vercel/speed-insights';
if(!['localhost','127.0.0.1'].includes(location.hostname)){
 inject({mode:'production',beforeSend:event=>({...event,url:event.url.split('?')[0]})});
 injectSpeedInsights({sampleRate:0.2});
}
