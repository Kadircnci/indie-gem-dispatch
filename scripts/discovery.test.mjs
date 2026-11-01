import test from 'node:test';import assert from 'node:assert/strict';import {matchesGame} from '../src/discovery.mjs';
const game={title:'Example — Studio',genre:['Puzzle'],platform:['Browser'],style:['Logic'],access:'Free demo',status:'Upcoming'};
test('free demo never matches free full game',()=>{assert.equal(matchesGame(game,{access:'Free game'}),false);assert.equal(matchesGame(game,{access:'Free demo'}),true);});
test('combined discovery constraints narrow results and respect release status',()=>{assert.equal(matchesGame(game,{search:' STUDIO ',platform:'Browser',style:'Logic',status:'Upcoming'}),true);assert.equal(matchesGame(game,{platform:'Windows'}),false);assert.equal(matchesGame(game,{status:'Released'}),false);});
test('missing facts do not match a selected access or style',()=>{assert.equal(matchesGame({title:'Unknown'},{access:'Free game'}),false);assert.equal(matchesGame({title:'Unknown'},{style:'Logic'}),false);});
