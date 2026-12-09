import assert from "node:assert/strict";
import {rankContent, scoreContent, makeFeedback, applyExplicitFeedback} from "./interest-recommender.mjs";
const profile={interests:[
  {id:"bodybuilding",tags:["bodybuilding","physique","muscle","derek lunsford"],weight:1,confidence:"high"},
  {id:"music",tags:["arthur verocai","instrumental","soundtrack"],weight:.8,confidence:"high"}
],sources:[{id:"eric-janicki",weight:.9}]};
const candidates=[
  {id:"a",title:"Derek Lunsford training update",topics:["bodybuilding","physique"],sourceId:"eric-janicki",quality:.9,publishedAt:"2026-12-07"},
  {id:"b",title:"A new jazz instrumental album",topics:["music","instrumental"],quality:.8,publishedAt:"2026-12-07"},
  {id:"c",title:"Generic celebrity gossip",topics:["celebrity"],quality:.4,publishedAt:"2026-12-07"},
  {id:"d",title:"Bodybuilding photography archive",topics:["bodybuilding","photography"],quality:.8,publishedAt:"2026-12-06"}
];
const ranked=rankContent(candidates,profile,{now:Date.parse("2026-12-08"),limit:4});
assert.equal(ranked.length,4);
assert.equal(ranked[0].id,"a");
assert.ok(ranked.some(x=>x.id==="c"),"discovery candidates remain eligible");
assert.ok(scoreContent(candidates[0],profile,{now:Date.parse("2026-12-08")}).matched.length);
const feedback=makeFeedback(candidates[0],"not_interested","2026-12-08T12:00:00Z");
const updated=applyExplicitFeedback(profile,feedback);
assert.ok(updated.interests[0].weight < profile.interests[0].weight);
assert.equal(profile.interests[0].weight,1,"original profile is immutable");
assert.equal(makeFeedback(candidates[2],"open").polarity,"neutral");
assert.equal(rankContent(candidates,profile,{dismissedIds:["a"]}).some(x=>x.id==="a"),false);
console.log("interest recommender tests passed");
