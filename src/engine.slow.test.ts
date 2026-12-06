// Long simulations: multi-season and multi-seed balance runs. Part of the full suite only (npm test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceWeekAuto, createWorld, getPlayer, getTeam } from './engine';
import type { World } from './types';
import { assertArtResolves } from './testing/art';
import { starStats, type StarStats } from './testing/stars';
import { ultimateStats } from './testing/ultimates';
import { careerTimeline } from './game/life';
import { MAX_DEPARTURES } from './beyond';
test('Ten years preserves rosters, histories, unique athlete IDs and valid championships',()=>{
 const w=createWorld(2026);for(let i=0;i<300;i++)advanceWeekAuto(w);
 assert.equal(w.season,11);assert.equal(w.week,1);
 assert.equal(w.trophies.filter(t=>t.competition==='GRAND RIFT CHAMPIONSHIP').length,10);
 assert.equal(w.teams.length,48);assert.equal(w.players.length,720);
 assert.ok(w.totalGames>=5400);
 assert.equal(new Set(w.players.map(p=>p.id)).size,720);
 const allRosterIds=w.teams.flatMap(t=>t.roster);
 assert.equal(allRosterIds.length,720);assert.equal(new Set(allRosterIds).size,720);
 assert.deepEqual([...allRosterIds].sort(),w.players.map(p=>p.id).sort());
 assert.ok(w.retired.length>150);
 for(const t of w.teams){assert.equal(t.roster.length,15);assert.equal(t.record.w+t.record.d+t.record.l,0);}
});

test('Stories with memory appear within ten seasons: lineages, close enemies, anniversaries and the Hall of Fame',()=>{
 const w=createWorld(2026);const seen=new Map<string,number>();const told=new Set<string>();
 while(w.season<=10){advanceWeekAuto(w);for(const s of w.news)if(s.badge&&!told.has(s.id)){told.add(s.id);seen.set(s.badge,(seen.get(s.badge)??0)+1);}}
 for(const badge of ['LINEAGE','NEMESIS','ANNIVERSARY','HALL OF FAME'])assert.ok((seen.get(badge)??0)>0,`no ${badge} story in ten seasons`);
 const heirs=[...w.players,...w.retired].filter(p=>p.lineage);
 assert.ok(heirs.length>0);
 for(const h of heirs){const a=getPlayer(w,h.lineage!.ancestorId)!;assert.ok(a.retired,'ancestors are retired');assert.equal(a.race,h.race);assert.ok(h.name.endsWith(a.name.slice(a.name.indexOf(' ')+1))||h.name===`${a.name} II`,`${h.name} carries the name of ${a.name}`);assert.ok(careerTimeline(w,h)[0].items.some(i=>i.kind==='lineage'),`${h.name}: the lineage opens the life`);}
 const inducted=w.retired.filter(p=>p.hallOfLegends);
 assert.ok(inducted.length>=2&&inducted.every(p=>(p.hallVote?.pct??0)>=75),'inductees got 75 % of the votes');
 assert.ok(w.storylines.some(s=>s.kind==='nemesis'));
 assert.ok(Object.keys(w.duels??{}).length<5000,'feud counters stay small');
});

// Long-run balance: five worlds simulated for 30 seasons each, shared by the tests below.
const LONG_SEEDS=[2026,1,2,3,4];
let longRuns:{seed:number;startRating:number;world:World}[]|undefined;
const meanRating=(w:World)=>w.players.reduce((s,p)=>s+p.rating,0)/w.players.length;
function runLong(){
 if(!longRuns)longRuns=LONG_SEEDS.map(seed=>{const world=createWorld(seed),startRating=meanRating(world);while(world.season<=30)advanceWeekAuto(world);return {seed,startRating,world};});
 return longRuns;
}

test('Mean rating stays within 2 points of year one across 30 seasons',()=>{
 for(const {seed,startRating,world} of runLong()){
  const end=meanRating(world);
  assert.ok(Math.abs(end-startRating)<=2,`seed ${seed}: ${startRating.toFixed(1)} -> ${end.toFixed(1)}`);
 }
});

test('No region wins more than 40% of world titles across 5 seeds x 30 seasons',()=>{
 const titles=[0,0,0,0];let total=0;
 for(const {world} of runLong())for(const t of world.trophies.filter(t=>t.competition==='GRAND RIFT CHAMPIONSHIP')){titles[getTeam(world,t.teamId).region]++;total++;}
 assert.equal(total,150);
 assert.ok(Math.max(...titles)<=total*.4,`titles by region: ${titles.join('/')}`);
});

test('MVPs span at least 4 roles and every season has positional awards',()=>{
 const roles=new Set<string>();
 for(const {world} of runLong()){
  const mvps=world.awards.filter(a=>a.award==='Golden Gargoyle');
  assert.equal(mvps.length,30);
  for(const a of mvps)roles.add(getPlayer(world,a.playerId)!.role);
  for(const name of ['Best Bastion','Best Breaker','Best Runner','Best Thrower','Best Raider','Best Trickster'])assert.equal(world.awards.filter(a=>a.award===name).length,30);
  assert.equal(world.awards.filter(a=>a.award==='Rookie of the Year').length,29);
 }
 assert.ok(roles.size>=4,`MVP roles: ${[...roles].join(', ')}`);
});

test('Club power drifts with results, and max level stays rare over 30 seasons',()=>{
 for(const {world} of runLong()){
  const start=createWorld(world.seed);
  const moved=world.teams.filter((t,i)=>Math.abs(t.power-start.teams[i].power)>=8).length;
  assert.ok(moved>=20,`only ${moved} clubs changed power`);
  const maxed=world.players.filter(p=>p.level>=15).length/world.players.length;
  assert.ok(maxed<.03,`max level share ${maxed}`);
 }
});

test('Every club and athlete still resolves raster art after 5 seasons',()=>{
 const w=createWorld(3131);
 while(w.season<=5)advanceWeekAuto(w);
 assert.equal(w.season,6);
 assertArtResolves(w,'after 5 seasons');
});

test('Games stay close: 30-35% end within one score (6 points) and under 12% by 20 or more',()=>{
 let games=0,close=0,blowouts=0;
 for(const seed of [55,66,77,88,99]){
  const w=createWorld(seed);
  while(w.season<=2)advanceWeekAuto(w);
  for(const m of w.matches){if(m.homeScore===null)continue;const margin=Math.abs(m.homeScore-m.awayScore!);games++;if(margin<=6)close++;if(margin>=20)blowouts++;}
 }
 assert.ok(games>5000,`games ${games}`);
 const closeShare=close/games,blowoutShare=blowouts/games;
 assert.ok(closeShare>=.30&&closeShare<=.35,`one-score games ${(closeShare*100).toFixed(1)}%`);
 assert.ok(blowoutShare<.12,`20+ games ${(blowoutShare*100).toFixed(1)}%`);
});

test('The chronicle stays varied: at least 60% unique story bodies over 10 seasons',()=>{
 const w=createWorld(2026),seen=new Set<string>(),bodies:string[]=[];
 while(w.season<=10){advanceWeekAuto(w);for(const s of w.news)if(!seen.has(s.id)){seen.add(s.id);bodies.push(s.body);}}
 assert.ok(bodies.length>500,`stories ${bodies.length}`);
 const share=new Set(bodies).size/bodies.length;
 assert.ok(share>=.6,`unique story bodies ${(share*100).toFixed(1)}%`);
});

test('Stars decide seasons without owning them: 5 seeds x 20 seasons',()=>{
 const acc:StarStats={withStar:0,withStarFinals:0,noStar:0,noStarFinals:0,knockouts:0,favouriteLosses:0,maxNationalShare:0};
 for(const seed of [2026,1,2,3,4])starStats(createWorld(seed),20,acc);
 const withRate=acc.withStarFinals/acc.withStar,withoutRate=acc.noStarFinals/acc.noStar;
 assert.ok(withRate>=2*withoutRate,`national finals: with a Legendary/Generational starter ${(withRate*100).toFixed(1)}%, without ${(withoutRate*100).toFixed(1)}%`);
 assert.ok(acc.maxNationalShare<=.5,`one club won ${(acc.maxNationalShare*100).toFixed(0)}% of its country's titles`);
 assert.ok(acc.favouriteLosses/acc.knockouts>=.2,`favourites lost only ${((acc.favouriteLosses/acc.knockouts)*100).toFixed(1)}% of knockouts`);
});

test('Definitivas matter without dominating: they decide 5-15% of close games',()=>{
 const acc={games:0,close:0,closeDecided:0,withUltimate:0,holders:0,players:0};
 for(const seed of [11,22,33]){const w=createWorld(seed);while(w.season<=3)advanceWeekAuto(w);ultimateStats(w,acc);}
 const share=acc.closeDecided/acc.close;
 assert.ok(acc.close>1000,`close games ${acc.close}`);
 assert.ok(share>=.05&&share<=.15,`close games decided by a Definitiva: ${(share*100).toFixed(1)}%`);
});

test('The Beyond is rare and never without an injury: departures over ten seasons, 3 seeds',()=>{
 let total=0;
 for(const seed of [2026,7,99]){
  const w=createWorld(seed),checked=new Set<string>();
  while(w.season<=10){
   advanceWeekAuto(w);
   for(const p of w.players.concat(w.retired)){
    if(!p.beyond||checked.has(p.id))continue;checked.add(p.id);
    // Every departure happened in a match, as an injury of that very athlete.
    const m=w.matches.find(x=>x.id===p.beyond!.matchId);
    assert.ok(m,`${p.name}: the match of the departure is kept`);
    const e=m.events.find(x=>x.playerId===p.id&&x.fatal);
    assert.ok(e&&e.kind==='injury',`${p.name}: left this plane without an injury in ${m.id}`);
    assert.ok([m.home,m.away].includes(p.beyond!.teamId),`${p.name}: departed in a match of their own club`);
   }
   // And every fatal event belongs to someone who departed.
   for(const m of w.matches)for(const e of m.events)if(e.fatal)assert.ok(getPlayer(w,e.playerId!)?.beyond?.matchId===m.id,`fatal event without a departure in ${m.id}`);
   // The departed are on no roster; everyone on a roster is in this plane.
   const rostered=new Set(w.teams.flatMap(t=>t.roster));
   for(const p of w.retired)if(p.beyond)assert.ok(!rostered.has(p.id),`${p.name} plays from the Beyond`);
  }
  const per=new Map<number,number>();
  for(const id of checked){const p=getPlayer(w,id)!;per.set(p.beyond!.season,(per.get(p.beyond!.season)??0)+1);}
  for(const [season,n] of per)assert.ok(n<=MAX_DEPARTURES,`seed ${seed}: ${n} departures in season ${season}`);
  total+=checked.size;
 }
 // About one every two seasons per world: rare, but it happens.
 assert.ok(total>=4&&total<=30,`departures in 30 seasons: ${total}`);
});
