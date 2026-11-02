import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {normalizeDetails} from '../lib/steam.mjs';
test('Steam media accepts only official HTTPS hosts and bounds image/video lists',()=>{
 const d=normalizeDetails('12',{steam_appid:12,name:'Test',screenshots:[{path_full:'https://evil.com/x'},{path_full:'https://shared.akamai.steamstatic.com/game.jpg',path_thumbnail:'javascript:alert(1)'}],movies:[{name:'Trailer',hls_h264:'https://video.akamai.steamstatic.com/trailer.m3u8',thumbnail:'https://evil.com/poster.jpg'},{name:'Bad',hls_h264:'https://evil.com/a.m3u8'}]});
 assert.equal(d.screenshots.length,1);assert.equal(d.screenshots[0].thumb,null);assert.equal(d.movies.length,1);assert.equal(d.movies[0].poster,null);
});
test('homepage exposes playable demos and future releases without calling an upcoming full game free',()=>{
 const html=fs.readFileSync('public/index.html','utf8'),demos=html.match(/aria-labelledby="demo-heading"([\s\S]*?)<\/section>/)?.[1];assert.ok(demos);for(const slug of ['netherwake','pigeons-must-die','stick-wars-the-laneborn'])assert.ok(demos.includes('/games/'+slug));assert.ok(!demos.includes('/games/foamgrave'));assert.match(html,/id="upcoming-heading"/);assert.match(html,/id="developer-updates-heading"/);assert.match(html,/separate from our independently written news/);
});
test('new sourced stories include credited screenshots, click-to-play trailers and valid provenance',()=>{
 for(const slug of ['netherwake','pigeons-must-die','foamgrave','stick-wars-the-laneborn']){const html=fs.readFileSync(`public/news/${slug}-developer-spotlight.html`,'utf8');assert.match(html,/data-steam-video/);assert.match(html,/preload="none"/);assert.match(html,/data-load-trailer/);assert.match(html,/official-gallery/);assert.match(html,/rights holders/);assert.match(html,/https:\/\/x.com\//);assert.ok(!/<video[^>]*\sautoplay/.test(html));assert.ok(!/<video[^>]*\ssrc=/.test(html));assert.match(html,/type="module" src="\/game-media.js"/);}
});
