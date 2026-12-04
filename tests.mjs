import { statusBadge,statusBackplate,chipArt,chipBackplate,chipIcon,ICON_PATHS } from './art.js';
import { ASSET_REFERENCE,RESOURCE_GROUPS,resourceCatalog,resourceSVG,resourceSheetSVG,resourceManifestCSV,resourceAtlasHTML } from './asset-catalog.js';
import { STATUS_VISUALS,STATUS_PLATES,ATTRIBUTE_ICONS,petStatusVisual,CHIP_PLATES,WEAPONS,HERO_WEAPONS,PRESET_COUNT,SHOP_PRODUCTS } from './content.js';
import { HEROES,PETS,CHIP_RARITIES,BAG_PAGE_SIZE,collectionPage,collectionGroup,towerFloorInfo,towerRating,TOWER_MAX_FLOOR } from './content.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeInitialState,validateSave,stats,power,createItem,equipItem,upgradeItem,reforgeItem,reforgeCost,salvageItems,mainValue,generateReward,applyReward,addXp,armorMultiplier,RARITIES,migrateSave,createChip,activeChipSlots,chipOwner,installChip,upgradeChip,expandBag,expansionCost,claimPending,affixRange,claimChipSamples,canChallengeTower,towerRewardPreview,completeTower,allowedWeaponTypes,canUseWeapon,equippedWeapon,equippedWeaponProfile,selectHero,presetReferences,isItemProtected,savePreset,applyPreset,deletePreset,checkPreset,matchesPreset,shopQuote,buyShopProduct,itemPower,battleEntryCheck } from './model.js';
import { Battle,hazardContains,rollManaCost,enemyStatuses,enemyDamageMultiplier,BOSS_CAST_NAMES } from './battle.js';

test('initial save and roundtrip retain valid loadout and eleven combat stats',()=>{
 const s=makeInitialState();assert.equal(validateSave(s),true);assert.equal(validateSave(JSON.parse(JSON.stringify(s))),true);assert.equal(Object.keys(stats(s)).length,11);assert.equal(new Set(Object.values(s.equipped)).size,8);
});
test('upgrade charges correct costs, improves stats and preserves rarity',()=>{
 const s=makeInitialState(),i=s.inventory[0],before=mainValue(i),gold=s.gold,mat=s.material;const result=upgradeItem(s,i.id);assert.equal(result.ok,true);assert.equal(i.grade,2);assert.equal(i.rarity,1);assert.ok(mainValue(i)>before);assert.equal(s.gold,gold-(130+i.level*12+90));assert.equal(s.material,mat-4);
 i.grade=RARITIES[i.rarity].cap;const snapshot=JSON.stringify(s);assert.equal(upgradeItem(s,i.id).ok,false);assert.equal(JSON.stringify(s),snapshot);
});
test('insufficient funds reject upgrades and reforges atomically',()=>{
 const s=makeInitialState();s.gold=0;const snapshot=JSON.stringify(s);assert.equal(upgradeItem(s,s.inventory[0].id).ok,false);assert.equal(reforgeItem(s,s.inventory[0].id).ok,false);assert.equal(JSON.stringify(s),snapshot);
});
test('locked affixes survive reforge without duplicated affix types',()=>{
 const s=makeInitialState(),i=s.inventory[8];i.affixes[0].locked=true;const locked=structuredClone(i.affixes[0]);const cost=reforgeCost(i),before=s.material;
 assert.equal(reforgeItem(s,i.id,()=>.4).ok,true);assert.deepEqual(i.affixes[0],locked);assert.equal(new Set(i.affixes.map(a=>a.key)).size,i.affixes.length);assert.equal(s.material,before-cost.material);
 i.affixes.forEach(a=>a.locked=true);const snapshot=JSON.stringify(s);assert.equal(reforgeItem(s,i.id).ok,false);assert.equal(JSON.stringify(s),snapshot);
});
test('salvage never removes locked or equipped items and does not double-credit duplicates',()=>{
 const s=makeInitialState(),worn=s.inventory[0],locked=s.inventory[8],loose=s.inventory[9];locked.locked=true;
 const result=salvageItems(s,[worn.id,locked.id,loose.id,loose.id]);assert.equal(result.count,1);assert.ok(s.inventory.includes(worn));assert.ok(s.inventory.includes(locked));assert.ok(!s.inventory.includes(loose));assert.equal(validateSave(s),true);
});
test('ring equipment refuses duplicate use and wrong-slot or level mismatches',()=>{
 const s=makeInitialState();const worn=s.equipped.ring1;assert.equal(equipItem(s,worn,'ring2').ok,false);const ring=s.inventory[8];assert.equal(equipItem(s,ring.id,'hat').ok,false);assert.equal(equipItem(s,ring.id,'ring2').ok,true);
 const high=createItem(50,2,'coat');s.inventory.push(high);assert.equal(equipItem(s,high.id).ok,false);assert.equal(validateSave(s),true);
});
test('four tiers share equipment level and rarity caps while higher tiers raise resource rewards',()=>{
 const s=makeInitialState();s.level=80;
 for(let world=0;world<5;world++)for(let tier=0;tier<4;tier++){const r=generateReward(s,{world,tier,mode:'gear',boss:false},()=>0);assert.equal(r.items[0].level,Math.min(80,(world+1)*20));assert.equal(r.items[0].rarity,2);}
 const easy=generateReward(s,{world:0,tier:0,mode:'gold'},()=>.5),hard=generateReward(s,{world:0,tier:3,mode:'gold'},()=>.5);assert.ok(hard.gold>easy.gold);assert.ok(hard.xp>easy.xp);
});
test('boss victory unlocks one difficulty and pays first-clear diamonds only once',()=>{
 const s=makeInitialState(),c={world:0,tier:0,mode:'gear',boss:true},initial=s.gems;applyReward(s,c,generateReward(s,c));assert.equal(s.unlocked,2);assert.equal(s.gems,initial+50);applyReward(s,c,generateReward(s,c));assert.equal(s.unlocked,2);assert.equal(s.gems,initial+50);assert.equal(validateSave(s),true);
});
test('levels progress independently of unlocked difficulty and stop at 100',()=>{
 const s=makeInitialState();addXp(s,10000000);assert.equal(s.level,100);assert.equal(s.xp,0);assert.equal(s.unlocked,1);addXp(s,123);assert.equal(s.xp,0);
});
test('penetration raises all armor-based damage and efficiency lowers roll cost',()=>{
 assert.ok(armorMultiplier(100,12,30)>armorMultiplier(100,12,0));assert.equal(rollManaCost(0),25);assert.equal(rollManaCost(25),18.75);assert.equal(rollManaCost(100),12.5);
});
test('left/right and inner/outer telegraphs use the same world-space predicates as damage',()=>{
 assert.equal(hazardContains({type:'left',x:500},499,200),true);assert.equal(hazardContains({type:'left',x:500},501,200),false);
 assert.equal(hazardContains({type:'right',x:500},501,200),true);assert.equal(hazardContains({type:'right',x:500},499,200),false);
 assert.equal(hazardContains({type:'inner',x:500,y:215,radius:150},500,215),true);assert.equal(hazardContains({type:'inner',x:500,y:215,radius:150},500,400),false);
 assert.equal(hazardContains({type:'outer',x:500,y:215,radius:190},500,215),false);assert.equal(hazardContains({type:'outer',x:500,y:215,radius:190},500,430),true);
});
test('malformed saves are rejected instead of silently corrupting loadouts',()=>{
 const s=makeInitialState();s.gold=-1;assert.equal(validateSave(s),false);s.gold=0;s.inventory[0].affixes[0].key='unknown';assert.equal(validateSave(s),false);
 const dup=makeInitialState();dup.equipped.ring2=dup.equipped.ring1;assert.equal(validateSave(dup),false);
});
function simulation(state,config,steer,steps=6100){
 const b=Object.create(Battle.prototype);b.hero=HEROES[state.hero];b.kit=b.hero.kit||b.hero.id;b.tower=config.tower?towerFloorInfo(config.floor):null;b.pet=PETS[state.pet];b.channel=false;b.pulse=0;b.petCd=0;b.petDuration=0;b.shield=0;b.dashSpeed=620;b.weapon=equippedWeaponProfile(state);b.shotIndex=0;b.s=stats(state);b.state=state;b.config=config;b.level=Math.min(100,12+config.world*19);b.scale=b.tower?b.tower.scale:Math.pow(1+config.world*.75,2)*(config.boss?1:1+config.tier*.5);if(b.tower)b.level=b.tower.level;
 b.player={x:500,y:420,hp:b.s.hp,mana:b.s.mana,dirX:0,dirY:-1,roll:0,rollCd:0,buff:0,flash:0,attack:0};
 Object.assign(b,{enemies:[],projectiles:[],effects:[],numbers:[],time:0,wave:0,kills:0,stacks:0,damage:0,nextWave:.9,auto:!config.boss,rate:1,paused:false,ended:false,keys:new Set(),joy:{x:0,y:0},targetMove:null,hazard:null,lastHazard:null,nextHazard:4,pattern:0,addsAt:11,weak:0,shake:0,hudAt:0,callbacks:{}});
 b.tone=()=>{};let report;b.callbacks.finish=r=>report=r;b.boss=config.boss?b.spawnBoss():null;
 for(let i=0;i<steps&&!b.ended;i++){if(steer)steer(b);b.update(.025);}return {b,report};
}
function evadeBoss(b){
 let target={x:550,y:330};if(b.hazard){const h=b.hazard;target=h.type==='left'?{x:575,y:330}:h.type==='right'?{x:425,y:330}:h.type==='inner'?{x:560,y:420}:{x:550,y:330};}
 b.targetMove=target;const d=Math.hypot(target.x-b.player.x,target.y-b.player.y);if(d>105&&b.player.rollCd<=0){b.player.dirX=(target.x-b.player.x)/d;b.player.dirY=(target.y-b.player.y)/d;b.roll();}
}
test('ordinary farming completes three waves with actual projectiles, kills and full stack cap',()=>{
 const {b,report}=simulation(makeInitialState(),{world:0,tier:0,mode:'gear',boss:false});assert.ok(report);assert.equal(report.won,true);assert.equal(report.kills,15);assert.equal(b.stacks,10);assert.ok(report.time<60);assert.ok(report.damage>2000);
});
test('boss challenge is winnable by evading mechanisms with the initial loadout',()=>{
 const {b,report}=simulation(makeInitialState(),{world:0,tier:0,mode:'gear',boss:true},evadeBoss);assert.ok(report);assert.equal(report.won,true);assert.ok(b.pattern>=2);assert.ok(report.time<150);
});
test('unattended boss fight fails and produces a meaningful remaining-health result',()=>{
 const {report}=simulation(makeInitialState(),{world:0,tier:0,mode:'gear',boss:true});assert.equal(report.won,false);assert.ok(report.bossRemaining>0);
});

test('each difficulty remains beatable with matching-level developed equipment',()=>{
 for(let world=0;world<5;world++){
  const s=makeInitialState();s.level=(world+1)*20;s.inventory=[];s.equipped={};
  for(const slot of ['hat','coat','pants','boots','ring1','ring2','necklace','weapon']){
   const i=createItem(s.level,2,slot.startsWith('ring')?'ring':slot,()=>.5);i.grade=10;i.affixes=[{key:'atk',value:8,locked:false},{key:'speed',value:7,locked:false},{key:'crit',value:5,locked:false}];s.inventory.push(i);s.equipped[slot]=i.id;
  }
  const {report}=simulation(s,{world,tier:0,mode:'gear',boss:true},evadeBoss);
  assert.equal(report.won,true,`difficulty ${world+1}: ${JSON.stringify(report)}`);
 }
});
test('low-level accessory upgrade gives visible growth and rarity does not change base affix roll',()=>{
 const a=createItem(1,0,'ring',()=>.5),b=createItem(1,2,'ring',()=>.5);assert.equal(a.affixes[0].value,b.affixes[0].value);assert.ok(mainValue(a,1)>mainValue(a,0));
});

test('telegraph border is dangerous, so standing exactly on the center line cannot bypass both cleaves',()=>{assert.equal(hazardContains({type:'left',x:500},500,300),true);assert.equal(hazardContains({type:'right',x:500},500,300),true);assert.equal(hazardContains({type:'inner',x:500,y:215,radius:150},650,215),true);});
test('v1 saves migrate without losing equipment, investments or installed chips',()=>{
 const old=makeInitialState();old.version=1;old.chipSlots=[old.chips[0].id,null];delete old.petLoadouts;delete old.hero;delete old.pet;delete old.bagCapacity;delete old.pendingItems;old.chips.forEach(c=>delete c.rarity);
 const items=JSON.stringify(old.inventory),gold=old.gold;const migrated=migrateSave(old);assert.equal(validateSave(migrated),true);assert.equal(migrated.version,3);assert.equal(migrated.gold,gold);assert.equal(JSON.stringify(migrated.inventory),items);assert.equal(activeChipSlots(migrated).length,4);assert.equal(activeChipSlots(migrated)[0],old.chipSlots[0]);assert.equal(old.version,1);
});
test('all three heroes and six pets alter actual stats and provide four independent sockets',()=>{
 const s=makeInitialState();assert.equal(Object.keys(HEROES).length,3);assert.equal(Object.keys(PETS).length,6);const hp=stats(s).hp;selectHero(s,'warrior');assert.ok(stats(s).hp>hp);selectHero(s,'mage');assert.ok(stats(s).mana>100);for(const pet of Object.keys(PETS)){s.pet=pet;assert.equal(activeChipSlots(s).length,4);assert.equal(validateSave(s),true);}
});
test('chip installation binds ownership and replacement atomically destroys only the old chip',()=>{
 const s=makeInitialState(),old=s.chips[0],next=s.chips[1];assert.equal(installChip(s,old.id,0).ok,true);assert.equal(chipOwner(s,old.id),'sprout');assert.equal(installChip(s,old.id,1).ok,false);
 const before=JSON.stringify(s);assert.equal(installChip(s,next.id,0).needsConfirmation,true);assert.equal(JSON.stringify(s),before);
 s.pet='owl';assert.equal(installChip(s,old.id,1).ok,false);assert.equal(activeChipSlots(s)[0],null);s.pet='sprout';const gold=s.gold,mat=s.material;assert.equal(installChip(s,next.id,0,true).ok,true);assert.ok(!s.chips.some(c=>c.id===old.id));assert.equal(s.gold,gold);assert.equal(s.material,mat);assert.equal(activeChipSlots(s)[0],next.id);assert.equal(validateSave(s),true);
});
test('chip rarity determines its upgrade cap and invalid ownership fails validation',()=>{
 const s=makeInitialState(),c=createChip('atk',0,()=>.5);c.grade=CHIP_RARITIES[0].cap;s.chips.push(c);const gold=s.gold;assert.equal(upgradeChip(s,c.id).ok,false);assert.equal(s.gold,gold);installChip(s,c.id,0);s.petLoadouts.owl[2]=c.id;assert.equal(validateSave(s),false);
});
test('full warehouse preserves loot in pending storage and expansion enables claiming it',()=>{
 const s=makeInitialState();while(s.inventory.length<s.bagCapacity)s.inventory.push(createItem(10,1));const config={world:0,tier:0,mode:'gear',boss:false},reward=generateReward(s,config,()=>.5);applyReward(s,config,reward);assert.equal(s.inventory.length,60);assert.equal(s.pendingItems.length,2);assert.ok(reward.items.every(i=>i.pending));const gems=s.gems,cost=expansionCost(s);assert.equal(expandBag(s).ok,true);assert.equal(s.gems,gems-cost);assert.equal(s.bagCapacity,90);assert.equal(claimPending(s).ok,true);assert.equal(s.pendingItems.length,0);assert.equal(s.inventory.length,62);assert.equal(validateSave(s),true);
});
test('warehouse expansion rejects insufficient diamonds without partial changes',()=>{
 const s=makeInitialState();s.gems=0;const before=JSON.stringify(s);assert.equal(expandBag(s).ok,false);assert.equal(JSON.stringify(s),before);
});
test('affix display shows actual rolling bounds even for preserved legacy outliers',()=>{
 const a={key:'atk',value:5};assert.deepEqual(affixRange(a,0),[2,7]);assert.deepEqual(affixRange(a,10),[2.8,9.8]);assert.deepEqual(affixRange({key:'atk',value:9},0),[2,7]);
});
function freshBattle(hero='ranger',pet='sprout'){
 const s=makeInitialState();selectHero(s,hero);s.pet=pet;const {b}=simulation(s,{world:0,tier:0,mode:'gear',boss:true},null,0);b.nextHazard=999;b.addsAt=999;b.boss.attack=999;return b;
}
test('pet active stays idle until manually triggered and cannot fire twice during cooldown',()=>{
 const b=freshBattle();for(let i=0;i<700;i++)b.update(.025);assert.equal(b.petCd,0);assert.equal(b.petDuration,0);assert.equal(b.usePet(),true);assert.equal(b.petBonus('crit'),25);assert.equal(b.usePet(),false);for(let i=0;i<205;i++)b.update(.025);assert.equal(b.petBonus('crit'),0);assert.ok(b.petCd>0);
});
test('mage toggle drains mana, damages nearby targets, restores energy on kill and shuts off at empty',()=>{
 const b=freshBattle('mage');b.player.y=300;b.player.attack=999;b.player.mana=50;const hp=b.boss.hp;assert.equal(b.useSkill(),true);b.update(.6);assert.ok(b.player.mana<50);assert.ok(b.boss.hp<hp);assert.equal(b.channel,true);assert.equal(b.useSkill(),true);assert.equal(b.channel,false);
 const enemy={x:500,y:300,hp:1,maxHp:1,def:0,radius:10};b.enemies.push(enemy);b.player.mana=20;b.hitEnemy(enemy,2,false);assert.equal(b.player.mana,32);assert.equal(b.stacks,0);
 b.channel=true;b.player.mana=0;b.update(.025);assert.equal(b.channel,false);
});
test('warrior basic attacks add at most six marks without passive bonus damage',()=>{
 const b=freshBattle('warrior');b.player.y=260;b.s.crit=0;b.boss.hp=b.boss.maxHp=100000;const start=b.boss.hp;
 for(let i=0;i<8;i++){b.player.attack=0;b.update(.025);}assert.equal(b.boss.marks,6);const expected=b.s.atk*b.weapon.damage*armorMultiplier(b.boss.def,b.state.level,b.s.pen)*8;assert.ok(Math.abs(start-b.boss.hp-expected)<.001);assert.equal(b.stacks,0);
});
test('warrior dash consumes hit marks, scales damage, heals and leaves rear enemies unchanged',()=>{
 const b=freshBattle('warrior');b.s.crit=0;b.player.x=500;b.player.y=360;b.player.hp=b.s.hp/2;b.boss.y=270;b.boss.marks=6;const rear={x:500,y:420,hp:100,maxHp:100,def:0,radius:10,marks:4};b.enemies.push(rear);b.player.dirX=0;b.player.dirY=-1;b.joy={x:0,y:-1};const start=b.boss.hp,health=b.player.hp;assert.equal(b.useSkill(),true);assert.equal(b.boss.marks,0);assert.equal(rear.marks,4);assert.equal(rear.hp,100);assert.ok(b.player.hp>health);assert.ok(start-b.boss.hp>b.s.atk*2);assert.equal(b.useSkill(),false);
});
test('all pet active effects produce their advertised battle changes',()=>{
 for(const id of Object.keys(PETS)){const b=freshBattle('ranger',id);b.player.hp=b.s.hp/2;b.player.mana=20;assert.equal(b.usePet(),true);const p=PETS[id];if(p.effect==='heal')assert.ok(b.player.hp>b.s.hp/2);else if(p.effect==='shield'){const hp=b.player.hp;assert.ok(b.shield>0);b.hitPlayer(10);assert.equal(b.player.hp,hp);}else {assert.equal(b.petBonus(p.effect),p.value);if(p.effect==='efficiency')assert.equal(b.player.mana,55);}assert.ok(b.petCd>0);}
});

test('reference sample pack is claimed once without replacing existing chips',()=>{const s=makeInitialState(),ids=s.chips.map(c=>c.id),count=s.chips.length;assert.equal(claimChipSamples(s).ok,true);assert.equal(s.chips.length,count+12);assert.deepEqual(s.chips.slice(0,count).map(c=>c.id),ids);assert.equal(claimChipSamples(s).ok,false);assert.equal(s.chips.length,count+12);assert.equal(validateSave(s),true);});
test('collection pagination supports 37 entries, filters and empty states without hard-coded counts',()=>{
 const catalog=Object.fromEntries(Array.from({length:37},(_,i)=>['pet'+i,{...PETS.sprout,id:'pet'+i,name:'样本'+i,effect:i%2?'heal':'crit'}]));const ids=[];
 for(let page=0;page<5;page++){const data=collectionPage(catalog,'pet',{page});assert.equal(data.pages,5);assert.ok(data.items.length<=8);ids.push(...data.items.map(e=>e.id));}
 assert.equal(new Set(ids).size,37);assert.equal(collectionPage(catalog,'pet',{filter:'生存'}).total,18);assert.equal(collectionPage(catalog,'pet',{query:'样本36'}).items[0].id,'pet36');assert.equal(collectionPage(catalog,'pet',{query:'不存在',page:9}).pages,1);assert.equal(collectionPage(catalog,'pet',{page:999}).page,4);
 const heroes=collectionPage(HEROES,'hero',{filter:'法师'});assert.equal(heroes.total,1);assert.equal(heroes.items[0].id,'mage');
});
test('adding a pet preserves existing save and initializes only the new four-slot loadout',()=>{
 const s=makeInitialState();installChip(s,s.chips[0].id,0);const equipped=JSON.stringify(s.equipped),oldSlots=[...s.petLoadouts.sprout];
 PETS.extension={...PETS.sprout,id:'extension',name:'新灵伴'};try{const next=migrateSave(s);assert.equal(validateSave(next),true);assert.deepEqual(next.petLoadouts.extension,[null,null,null,null]);assert.deepEqual(next.petLoadouts.sprout,oldSlots);assert.equal(JSON.stringify(next.equipped),equipped);assert.equal(s.petLoadouts.extension,undefined);}finally{delete PETS.extension;}
});
test('old progress opens equivalent tower checkpoints without fabricating timing records',()=>{
 const s=makeInitialState();s.unlocked=3;delete s.tower;const next=migrateSave(s);assert.equal(next.tower.cleared,8);assert.deepEqual(next.tower.records,{});assert.equal(validateSave(next),true);
});
test('tower rating thresholds are explicit and grant larger renewable resource rewards for faster clears',()=>{
 assert.equal(towerRating(45).rank,'S');assert.equal(towerRating(45.01).rank,'A');assert.equal(towerRating(75).rank,'A');assert.equal(towerRating(110).rank,'B');assert.equal(towerRating(150).rank,'C');
 const s=makeInitialState();assert.ok(towerRewardPreview(s,1,40).gold>towerRewardPreview(s,1,120).gold);assert.ok(towerRewardPreview(s,8,120).material>towerRewardPreview(s,1,120).material);
});
test('tower blocks skipped floors, failure and invalid timings without charging or awarding',()=>{
 const s=makeInitialState(),before=JSON.stringify(s);assert.equal(canChallengeTower(s,2),false);assert.equal(completeTower(s,2,{won:true,time:35}).ok,false);assert.equal(completeTower(s,1,{won:false,time:35}).ok,false);assert.equal(completeTower(s,1,{won:true,time:0}).ok,false);assert.equal(completeTower(s,1,{won:true,time:151}).ok,false);assert.equal(JSON.stringify(s),before);
});
test('tower first clear, repeat rewards and personal best are separate and idempotent for first-clear prizes',()=>{
 const s=makeInitialState(),gems=s.gems;const first=completeTower(s,1,{won:true,time:90},()=>.5).reward;assert.equal(first.first,true);assert.equal(first.rank,'B');assert.equal(first.items.length,1);assert.equal(first.items[0].rarity,2);assert.equal(s.tower.cleared,1);assert.equal(s.gems,gems+20);
 const second=completeTower(s,1,{won:true,time:40},()=>.5).reward;assert.equal(second.first,false);assert.equal(second.gems,0);assert.equal(second.items.length,0);assert.equal(second.record,true);assert.ok(second.gold>first.gold);assert.equal(s.gems,gems+20);assert.equal(s.tower.records[1].bestTime,40);assert.equal(s.tower.records[1].clears,2);
 completeTower(s,1,{won:true,time:80});assert.equal(s.tower.records[1].bestTime,40);assert.equal(s.tower.records[1].clears,3);assert.equal(validateSave(s),true);
});
test('tower checkpoint unlocks resource difficulty and awards a chip on every victory',()=>{
 const s=makeInitialState();for(let floor=1;floor<=4;floor++){const result=completeTower(s,floor,{won:true,time:60},()=>.5);assert.equal(result.ok,true);if(floor<4)assert.equal(s.unlocked,1);else {assert.equal(s.unlocked,2);assert.equal(result.reward.chips[0].rarity,2);assert.equal(result.reward.gems,50);}}
 const again=completeTower(s,4,{won:true,time:100},()=>.5).reward;assert.equal(again.chips.length,1);assert.equal(again.gems,0);assert.equal(again.newWorld,false);assert.equal(validateSave(s),true);
});
test('tower first-clear equipment honors warehouse overflow protection and level ceiling',()=>{
 const s=makeInitialState();while(s.inventory.length<s.bagCapacity)s.inventory.push(createItem(10,0));const r=completeTower(s,1,{won:true,time:60}).reward;assert.equal(r.items[0].level,s.level);assert.equal(s.pendingItems.length,1);assert.equal(s.inventory.length,60);assert.equal(validateSave(s),true);
});
test('tower new hazard shapes use precise finite geometry',()=>{
 const charge={type:'charge',x:100,y:100,tx:300,ty:100,width:60};assert.equal(hazardContains(charge,200,120),true);assert.equal(hazardContains(charge,200,160),false);assert.equal(hazardContains(charge,500,100),false);
 assert.equal(hazardContains({type:'sigils',circles:[{x:200,y:300,radius:50}]},200,300),true);assert.equal(hazardContains({type:'sigils',circles:[{x:200,y:300,radius:50}]},300,300),false);
 assert.equal(hazardContains({type:'cross',x:500,y:250,width:100},500,500),true);assert.equal(hazardContains({type:'cross',x:500,y:250,width:100},620,370),false);
});
function evadeTower(b){
 let target={x:b.boss.x+55,y:b.boss.y+105};const h=b.hazard;
 if(h){const candidates=[];for(let y=100;y<=530;y+=35)for(let x=70;x<=930;x+=35){if(!hazardContains(h,x,y)&&!hazardContains(h,x-12,y)&&!hazardContains(h,x+12,y)&&!hazardContains(h,x,y-12)&&!hazardContains(h,x,y+12))candidates.push({x,y,score:Math.hypot(x-b.player.x,y-b.player.y)+Math.abs(Math.hypot(x-b.boss.x,y-b.boss.y)-130)*.25});}candidates.sort((a,b)=>a.score-b.score);target=candidates[0]||target;}
 b.targetMove=target;const d=Math.hypot(target.x-b.player.x,target.y-b.player.y);if(d>100&&b.player.rollCd<=0){b.player.dirX=(target.x-b.player.x)/d;b.player.dirY=(target.y-b.player.y)/d;b.useSkill();}if(b.petCd<=0&&b.time>4)b.usePet();
}
test('first tower floor is winnable with initial loadout while avoiding mechanics',()=>{
 const info=towerFloorInfo(1),{b,report}=simulation(makeInitialState(),{world:info.world,tier:0,mode:'gear',boss:true,tower:true,floor:1},evadeTower);assert.equal(report.won,true);assert.ok(b.pattern>=2);assert.ok(report.time<150);
});
test('all four tower archetypes produce their actual unique attack patterns',()=>{
 for(let floor=1;floor<=4;floor++){const s=makeInitialState(),info=towerFloorInfo(floor),{b}=simulation(s,{world:info.world,tier:info.step,mode:'gear',boss:true,tower:true,floor},null,0);b.nextHazard=0;b.addsAt=999;b.boss.attack=999;const pos=b.boss.x;b.updateBoss(.025);assert.equal(b.hazard.type,info.boss.patterns[0]);if(floor===2)assert.ok(Number.isFinite(b.hazard.tx));if(floor===3)assert.equal(b.hazard.circles.length,3);if(floor===4)assert.equal(b.hazard.width,95);assert.ok(Number.isFinite(pos));}
});
test('enemy status list includes actual marks, timed weakness and buffs, excluding dead enemies',()=>{
 const enemy={hp:100,boss:true,marks:4,inspired:2.5,enraged:true};const list=enemyStatuses(enemy,1.2);assert.deepEqual(list.map(s=>s.id),['marks','exposed','inspired','enraged']);assert.equal(list[0].count,4);assert.equal(list[1].time,1.2);assert.equal(list[2].time,2.5);assert.equal(list[3].time,null);assert.deepEqual(enemyStatuses({...enemy,hp:0},3),[]);assert.ok(!enemyStatuses({...enemy,boss:false},3).some(s=>s.id==='exposed'));
});
test('summoned inspiration increases outgoing damage only while its timer remains active',()=>{
 const b=freshBattle();b.spawnEnemy(0,true);const add=b.enemies.find(e=>!e.boss);assert.equal(add.inspired,6);assert.equal(enemyDamageMultiplier(add),1.2);assert.ok(b.enemyStatuses(add).some(s=>s.id==='inspired'));
 add.x=40;add.y=80;add.speed=0;add.attack=999;b.player.attack=999;for(let i=0;i<241;i++)b.update(.025);assert.equal(add.inspired,0);assert.equal(enemyDamageMultiplier(add),1);assert.ok(!b.enemyStatuses(add).some(s=>s.id==='inspired'));
});
test('boss rage activates at low health and produces real bonus damage without stacking repeatedly',()=>{
 const b=freshBattle();b.boss.hp=b.boss.maxHp*.3;b.player.attack=999;b.update(.025);assert.equal(b.boss.enraged,true);assert.equal(enemyDamageMultiplier(b.boss),1.2);b.update(.025);assert.equal(enemyDamageMultiplier(b.boss),1.2);assert.equal(b.enemyStatuses(b.boss).filter(s=>s.id==='enraged').length,1);
});
test('warrior marks disappear from enemy health status after a consuming strike',()=>{
 const b=freshBattle('warrior');b.player.x=500;b.player.y=360;b.boss.y=270;b.boss.marks=5;b.joy={x:0,y:-1};assert.equal(b.enemyStatuses(b.boss)[0].count,5);b.useSkill();assert.ok(!b.enemyStatuses(b.boss).some(s=>s.id==='marks'));
});
test('all boss casts expose names only without movement instructions',()=>{
 assert.deepEqual(Object.keys(BOSS_CAST_NAMES).sort(),['left','right','inner','outer','charge','sigils','cross'].sort());assert.equal(BOSS_CAST_NAMES.charge,'荒牙突袭');assert.ok(Object.values(BOSS_CAST_NAMES).every(name=>name.length<=6&&!/[·：]/.test(name)));
});
test('shared status widget renders only the stack number as visible text and hides name/time in accessibility metadata',()=>{
 const widget=statusBadge({id:'marks',name:'战意印记',type:'debuff',icon:'mark',count:6,time:1.5,duration:3});assert.equal(widget.replace(/<[^>]*>/g,'').trim(),'6');assert.ok(widget.includes('class="status-badge debuff"'));assert.ok(widget.includes('class="status-time-mask"'));assert.ok(widget.includes('--status-sweep:180deg'));assert.ok(widget.includes('aria-label="战意印记，6层，剩余1.5秒"'));assert.ok(!widget.includes('<small')&&!widget.includes('title='));
});
test('status countdown mask is bounded and permanent effects have no fake cooldown or stack badge',()=>{
 const base={name:'攻速',icon:'bolt',type:'buff',duration:3};assert.ok(statusBadge({...base,time:3}).includes('--status-sweep:0deg'));assert.ok(statusBadge({...base,time:0}).includes('--status-sweep:360deg'));assert.ok(statusBadge({...base,time:12}).includes('--status-sweep:0deg'));const permanent=statusBadge({name:'攻击',icon:'sword',type:'buff'});assert.ok(!permanent.includes('status-time-mask')&&!permanent.includes('class="status-stack"'));assert.equal(permanent.replace(/<[^>]*>/g,'').trim(),'');
});
test('player and enemy status visuals reuse effect glyphs and only two backplates',()=>{
 assert.deepEqual(Object.keys(STATUS_PLATES).sort(),['buff','debuff']);assert.equal(petStatusVisual(PETS.fox).icon,STATUS_VISUALS.haste.icon);assert.equal(petStatusVisual(PETS.fox,true).icon,STATUS_VISUALS.haste.icon);assert.equal(petStatusVisual(PETS.owl).icon,petStatusVisual(PETS.owl,true).icon);assert.equal(enemyStatuses({hp:100,enraged:true})[0].icon,petStatusVisual(PETS.sprout).icon);assert.notEqual(STATUS_VISUALS.exposed.icon,STATUS_VISUALS.defense.icon);assert.notEqual(statusBackplate('buff'),statusBackplate('debuff'));
});
test('timed effects publish real durations, shield points are not mislabeled as stacks, depleted shield disappears',()=>{
 const b=freshBattle('ranger','turtle');b.usePet();let shield=b.statuses().find(s=>s.id==='pet-active');assert.equal(shield.duration,6);assert.equal(shield.count,undefined);b.shield=0;assert.ok(!b.statuses().some(s=>s.id==='pet-active'));b.player.buff=1.5;const haste=b.statuses().find(s=>s.id==='haste');assert.equal(haste.duration,3);assert.equal(haste.time,1.5);const effects=enemyStatuses({hp:100,boss:true,inspired:4},2);assert.equal(effects.find(s=>s.id==='exposed').duration,3);assert.equal(effects.find(s=>s.id==='inspired').duration,6);
});
test('actual asset catalog covers gear, chip source layers, both status plates and all shared icons',()=>{
 const list=resourceCatalog();assert.equal(list.filter(e=>e.kind==='gear').length,6);assert.equal(list.filter(e=>e.kind==='chip').length,0);assert.equal(list.filter(e=>e.kind==='plate').length,2);assert.equal(new Set(list.map(e=>e.id)).size,list.length);for(const e of list){assert.ok(e.source&&e.reuse);if(e.kind==='icon'||e.kind==='status')assert.ok(ICON_PATHS[e.key],e.id);const svg=resourceSVG(e);assert.ok(svg.startsWith('<svg')&&svg.includes('xmlns="http://www.w3.org/2000/svg"'));assert.ok(!svg.includes('undefined'),e.id);}assert.equal(list.filter(e=>e.kind==='weapon').length,6);assert.equal(list.filter(e=>e.group==='equipment'&&e.slot==='ring').length,1);
});
test('chip art uses actual shared attribute path and exported sheet names every catalog entry',()=>{
 assert.ok(chipArt('pen',2).includes(ICON_PATHS[ATTRIBUTE_ICONS.pen]));const sheet=resourceSheetSVG(),manifest=resourceManifestCSV();for(const e of resourceCatalog()){assert.ok(sheet.includes(e.id),e.id);assert.ok(manifest.includes(e.id),e.id);}assert.ok(manifest.startsWith('\ufeff'));
});
test('chip art composes one of exactly four independent rarity plates with an invariant attribute icon',()=>{
 assert.equal(CHIP_PLATES.length,4);assert.equal(new Set(CHIP_PLATES.map((_,i)=>chipBackplate(i))).size,4);
 for(const type of Object.keys(ATTRIBUTE_ICONS)){const glyph=chipIcon(type);assert.ok(!glyph.includes('data-rarity'));for(let r=0;r<CHIP_RARITIES.length;r++){const art=chipArt(type,r);assert.ok(art.includes(chipBackplate(r)));assert.ok(art.includes(ICON_PATHS[ATTRIBUTE_ICONS[type]]));assert.equal((art.match(/data-layer="rarity"/g)||[]).length,1);assert.equal((art.match(/data-layer="attribute"/g)||[]).length,1);assert.ok(art.includes('color="#edf4df"'));}}
});
test('resource atlas distinguishes chip layer assets from combinations and removes the unused skill-icon category',()=>{
 const catalog=resourceCatalog();assert.equal(catalog.filter(e=>e.kind==='chip-plate').length,4);assert.equal(catalog.filter(e=>e.groups?.includes('chips')).length,11);assert.equal(catalog.filter(e=>e.kind==='chip').length,0);assert.equal(catalog.filter(e=>e.group==='chips'&&e.kind==='chip-plate').length,4);assert.equal(RESOURCE_GROUPS.skills,undefined);assert.ok(!catalog.some(e=>e.id.startsWith('skill/')));assert.ok(!ASSET_REFERENCE.some(e=>e.name.includes('技能图标')));for(const h of Object.values(HEROES))assert.ok(!h.activeIcon&&!h.passiveIcon);for(const pet of Object.values(PETS))assert.ok(!pet.activeIcon);
});
test('weapon slot replaces bracelet without increasing the eight-slot loadout',()=>{
 const s=makeInitialState();assert.equal(Object.keys(s.equipped).length,8);assert.ok(s.equipped.weapon);assert.equal(s.equipped.bracelet,undefined);assert.equal(Object.keys(WEAPONS).length,6);assert.equal(s.presets.length,6);assert.equal(validateSave(s),true);
});
test('legacy bracelet migration preserves item identity, upgrades, rolls and protection and is repeatable',()=>{
 const old=makeInitialState();old.version=2;delete old.presets;delete old.weaponSamplesGranted;const weapon=old.inventory.find(i=>i.id===old.equipped.weapon);weapon.slot='bracelet';delete weapon.weaponType;weapon.name='苍翠护腕';weapon.grade=5;weapon.locked=true;old.equipped.bracelet=weapon.id;delete old.equipped.weapon;old.inventory=old.inventory.filter(i=>i.slot!=='weapon');old.hero='mage';const affixes=JSON.stringify(weapon.affixes),gold=old.gold;
 const next=migrateSave(old),converted=next.inventory.find(i=>i.id===weapon.id);assert.equal(validateSave(next),true);assert.equal(next.equipped.weapon,weapon.id);assert.equal(converted.slot,'weapon');assert.equal(converted.weaponType,'staff');assert.equal(converted.grade,5);assert.equal(converted.locked,true);assert.equal(JSON.stringify(converted.affixes),affixes);assert.equal(next.gold,gold);assert.equal(next.inventory.length,migrateSave(next).inventory.length);assert.equal(old.equipped.weapon,undefined);
});
test('incompatible weapons cannot be equipped and hero switching preserves all shared gear and pet',()=>{
 const s=makeInitialState(),staff=s.inventory.find(i=>i.weaponType==='staff'),gear={...s.equipped},pet=s.pet,level=s.level;
 const before=JSON.stringify(s);assert.equal(equipItem(s,staff.id).ok,false);assert.equal(JSON.stringify(s),before);assert.equal(selectHero(s,'mage').ok,true);assert.equal(equippedWeapon(s).weaponType,'staff');assert.equal(s.pet,pet);assert.equal(s.level,level);for(const slot of Object.keys(gear).filter(k=>k!=='weapon'))assert.equal(s.equipped[slot],gear[slot]);assert.equal(validateSave(s),true);
});
test('weapon drops are limited to the active hero types and equipment upgrade never changes weapon type',()=>{
 const s=makeInitialState();for(const hero of Object.keys(HEROES)){selectHero(s,hero);let seed=71;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};let seen=0;for(let i=0;i<80;i++){const reward=generateReward(s,{world:0,tier:3,mode:'gear'},rng);for(const item of reward.items)if(item.slot==='weapon'){seen++;assert.ok(allowedWeaponTypes(hero).includes(item.weaponType));}}assert.ok(seen>0);}
 const w=equippedWeapon(s),type=w.weaponType;s.gold=99999;s.material=999;assert.equal(upgradeItem(s,w.id).ok,true);assert.equal(w.weaponType,type);
});
test('shared loadout snapshots switch hero, pet and gear atomically without copying or reverting upgraded gear',()=>{
 const s=makeInitialState(),startIds=s.inventory.map(i=>i.id);assert.equal(savePreset(s,0,'弓箭 · 刷图').ok,true);const savedWeapon=s.equipped.weapon;selectHero(s,'mage');s.pet='owl';assert.equal(savePreset(s,1,'电场 · 回能').ok,true);assert.equal(matchesPreset(s,s.presets[1]),true);
 const stored=s.inventory.find(i=>i.id===savedWeapon);stored.grade++;assert.equal(applyPreset(s,0).ok,true);assert.equal(s.hero,'ranger');assert.equal(s.pet,'sprout');assert.equal(s.equipped.weapon,savedWeapon);assert.equal(stored.grade,2);assert.deepEqual(s.inventory.map(i=>i.id),startIds);assert.equal(validateSave(s),true);
});
test('saved loadouts protect unequipped gear from salvage and clearing a record keeps the item',()=>{
 const s=makeInitialState(),oldWeapon=s.equipped.weapon;savePreset(s,0,'保护测试');const replacement=s.inventory.find(i=>i.slot==='weapon'&&i.id!==oldWeapon);equipItem(s,replacement.id);assert.equal(isItemProtected(s,oldWeapon),true);assert.equal(presetReferences(s,oldWeapon).length,1);assert.equal(salvageItems(s,[oldWeapon]).count,0);assert.equal(deletePreset(s,0).ok,true);assert.ok(s.inventory.some(i=>i.id===oldWeapon));assert.equal(isItemProtected(s,oldWeapon),false);assert.equal(salvageItems(s,[oldWeapon]).count,1);
});
test('missing or incompatible saved loadout never partially applies or overwrites current shared state',()=>{
 const s=makeInitialState();savePreset(s,0,'缺件');const id=s.presets[0].equipped.hat;selectHero(s,'mage');s.pet='owl';s.inventory=s.inventory.filter(i=>i.id!==id);s.equipped.hat=null;let before=JSON.stringify(s);assert.equal(applyPreset(s,0).ok,false);assert.equal(JSON.stringify(s),before);
 s.presets[0].equipped.hat=null;s.presets[0].hero='mage';before=JSON.stringify(s);assert.equal(applyPreset(s,0).ok,false);assert.equal(JSON.stringify(s),before);
});
test('preset overwrite is explicit and saving the same equipment to multiple slots does not duplicate it',()=>{
 const s=makeInitialState();savePreset(s,0,'一');const before=JSON.stringify(s);assert.equal(savePreset(s,0,'二').needsConfirmation,true);assert.equal(JSON.stringify(s),before);assert.equal(savePreset(s,0,'二',true).ok,true);savePreset(s,1,'三');assert.equal(presetReferences(s,s.equipped.weapon).length,2);assert.equal(validateSave(s),true);
});
function battleWithWeapon(type){const w=WEAPONS[type],s=makeInitialState();selectHero(s,w.hero);s.equipped.weapon=s.inventory.find(i=>i.weaponType===type).id;const {b}=simulation(s,{world:0,tier:0,mode:'gear',boss:true},null,0);b.s.crit=0;b.enemies=[];b.boss=null;b.player.x=300;b.player.y=300;return b;}
function dummy(x,y){return {id:Math.random(),x,y,hp:10000,maxHp:10000,def:0,radius:12,attack:999,flash:0,speed:0,kind:'slime'};}
test('weapon affixes and installed pet chips add skill damage and survive a save roundtrip',()=>{
 const state=makeInitialState();
 const weapon=equippedWeapon(state);
 const bonusFromOtherGear=stats(state).skillDamage-(weapon.affixes.some(a=>a.key==='skillDamage')?stats({...state,equipped:{weapon:weapon.id}}).skillDamage:0);
 assert.equal(reforgeItem(state,weapon.id,()=>.999).ok,true);
 assert.equal(weapon.affixes[0].key,'skillDamage');
 assert.ok(createItem(10,0,'weapon',()=>.999).affixes.some(a=>a.key==='skillDamage'));
 const chip=generateReward(state,{world:0,tier:0,mode:'chip'},()=>.999).chips[0];
 assert.equal(chip.type,'skillDamage');
 state.chips.push(chip);
 assert.ok(installChip(state,chip.id,0).ok);
 assert.ok(upgradeChip(state,chip.id).ok);
 assert.ok(upgradeItem(state,weapon.id).ok);
 const expected=bonusFromOtherGear+Math.round(weapon.affixes[0].value*(1+.04*weapon.grade)*10)/10;
 assert.equal(stats(state).skillDamage,Math.round((expected+chip.value*1.12)*10)/10);
 assert.ok(Number.isFinite(itemPower(weapon)));
 const restored=migrateSave(JSON.parse(JSON.stringify(state)));
 assert.ok(validateSave(restored));
 assert.equal(stats(restored).skillDamage,stats(state).skillDamage);
 restored.pet='owl';
 assert.equal(stats(restored).skillDamage,Math.round(expected*10)/10);
});
test('skill damage scales each electric pulse and the full marked dash independently of healing, mana and basic attacks',()=>{
 for(const type of ['staff','swordshield','bow']){
  const result=bonus=>{
   const b=battleWithWeapon(type),target=dummy(330,300);
   b.s.skillDamage=bonus;
   b.enemies=[target];
   b.player.hp=b.s.hp/2;
   target.marks=6;
   const normal=b.damageFor(target,b.weapon.damage).damage;
   assert.ok(b.useSkill());
   if(b.channel){b.updateChannel(.6);b.updateChannel(.6);}
   return {damage:target.maxHp-target.hp,hp:b.player.hp,mana:b.player.mana,buff:b.player.buff,normal};
  };
  const base=result(0),boosted=result(25);
  if(type==='bow')assert.equal(base.damage,0);else assert.ok(base.damage>0);
  assert.ok(Math.abs(boosted.damage-1.25*base.damage)<1e-8);
  assert.deepEqual({...boosted,damage:0},{...base,damage:0});
 }
});
test('pistols and bow have distinct projectile cadence and damage while skills use the same attack stat',()=>{
 const gun=battleWithWeapon('pistols'),bow=battleWithWeapon('bow');const a=dummy(400,300),b=dummy(400,300);gun.enemies=[a];bow.enemies=[b];gun.basicAttack(a);bow.basicAttack(b);assert.equal(gun.projectiles[0].kind,'bullet');assert.equal(bow.projectiles[0].kind,'arrow');assert.ok(gun.s.speed>bow.s.speed);assert.equal(gun.s.atk,bow.s.atk);assert.ok(bow.projectiles[0].damage>gun.projectiles[0].damage);assert.equal(gun.damageFor(a,1).damage,bow.damageFor(b,1).damage);
});
test('staff ray hits multiple aligned targets once and excludes enemies outside its width or behind',()=>{
 const b=battleWithWeapon('staff'),targets=[dummy(370,300),dummy(450,300),dummy(430,355),dummy(260,300)];b.enemies=targets;b.basicAttack(targets[0]);assert.ok(targets[0].hp<10000);assert.ok(targets[1].hp<10000);assert.equal(targets[2].hp,10000);assert.equal(targets[3].hp,10000);assert.equal(b.projectiles.length,0);assert.ok(b.effects.some(e=>e.kind==='beam'));
});
test('tome projectile explodes at its impact point, hits nearby enemies once and ignores distant ones',()=>{
 const b=battleWithWeapon('tome'),targets=[dummy(400,300),dummy(440,330),dummy(560,300)];b.enemies=targets;b.basicAttack(targets[0]);assert.equal(b.projectiles[0].kind,'orb');assert.equal(targets[0].hp,10000);for(let i=0;i<100;i++)b.updateProjectiles(.025);assert.ok(targets[0].hp<10000);assert.ok(targets[1].hp<10000);assert.equal(targets[2].hp,10000);const health=targets[0].hp;b.updateProjectiles(1);assert.equal(targets[0].hp,health);assert.ok(b.effects.some(e=>e.kind==='blast'));
});
test('dual blades increase cadence and add one mark per basic attack while sword shield reduces incoming damage by 15 percent',()=>{
 const blades=battleWithWeapon('blades'),guard=battleWithWeapon('swordshield');assert.ok(blades.s.speed>guard.s.speed);const a=dummy(340,300),b=dummy(340,300);blades.enemies=[a];guard.enemies=[b];blades.basicAttack(a);guard.basicAttack(b);assert.equal(a.marks,1);assert.equal(b.marks,1);const bh=blades.player.hp,gh=guard.player.hp;blades.hitPlayer(100);guard.hitPlayer(100);assert.ok(Math.abs((gh-guard.player.hp)/(bh-blades.player.hp)-.85)<.00001);assert.ok(guard.statuses().some(s=>s.id==='weapon-guard'));assert.ok(!blades.statuses().some(s=>s.id==='weapon-guard'));
});
test('weapon catalog exports all six types and three quality colors without the removed bracelet slot',()=>{
 const list=resourceCatalog();assert.equal(list.filter(i=>i.kind==='weapon').length,6);assert.ok(!list.some(i=>i.slot==='bracelet'));for(const type of Object.keys(WEAPONS))assert.equal(list.filter(i=>i.kind==='weapon'&&i.type===type).length,1);
});

test('power treats rapid low-damage and slower heavy weapons comparably without mutating gear',()=>{
 const s=makeInitialState(),weapon=equippedWeapon(s);weapon.weaponType='bow';const bow=power(s);weapon.weaponType='pistols';const before=JSON.stringify(s),guns=power(s);assert.ok(Math.abs(guns/bow-1)<.05,'similar basic DPS should have similar score');assert.equal(JSON.stringify(s),before);
 assert.ok(resourceCatalog().some(e=>e.id==='icon/shield'&&e.reuse.includes(STATUS_VISUALS.guard.name)));
});

test('golden chips keep their rarity, support installation and grade 15, and survive save roundtrip',()=>{
 const s=makeInitialState(),c=createChip('pen',3,()=>.5);assert.equal(c.value,14);assert.equal(CHIP_RARITIES[c.rarity].name,'传说');c.grade=14;s.chips.push(c);
 assert.equal(installChip(s,c.id,2).ok,true);assert.equal(upgradeChip(s,c.id).ok,true);assert.equal(c.grade,15);assert.equal(c.rarity,3);const before=JSON.stringify(s);assert.equal(upgradeChip(s,c.id).ok,false);assert.equal(JSON.stringify(s),before);
 const loaded=migrateSave(JSON.parse(before));assert.equal(validateSave(loaded),true);assert.equal(loaded.petLoadouts.sprout[2],c.id);assert.equal(loaded.chips.find(x=>x.id===c.id).rarity,3);
 c.rarity=4;assert.equal(validateSave(s),false);
});
test('chip farming rolls all four qualities and repeat tower checkpoints can award gold',()=>{
 const s=makeInitialState(),config={world:0,tier:0,mode:'chip'};assert.deepEqual([.005,.04,.3,.9].map(n=>generateReward(s,config,()=>n).chips[0].rarity),[3,2,1,0]);
 assert.equal(generateReward(s,{...config,world:4,tier:3},()=>.05).chips[0].rarity,3);assert.equal(generateReward(s,config,()=>.05).chips[0].rarity,2);
 s.tower.cleared=3;const first=completeTower(s,4,{won:true,time:100},()=>.5);assert.equal(first.reward.chips[0].rarity,2);const repeat=completeTower(s,4,{won:true,time:100},()=>0);assert.equal(repeat.reward.chips[0].rarity,3);assert.equal(validateSave(s),true);
});
test('old claimed chip samples receive only the three missing gold samples once, preserving bindings',()=>{
 const s=makeInitialState();s.chipSamplesClaimed=true;const existing=structuredClone(s.chips),slots=structuredClone(s.petLoadouts);assert.equal(claimChipSamples(s).ok,true);assert.deepEqual(s.chips.slice(0,existing.length),existing);assert.deepEqual(s.petLoadouts,slots);const added=s.chips.slice(existing.length);assert.equal(added.length,3);assert.ok(added.every(c=>c.rarity===3));const before=JSON.stringify(s);assert.equal(claimChipSamples(s).ok,false);assert.equal(JSON.stringify(s),before);
});
test('atlas filters resolve the same used glyphs as the game and each export counts them once',()=>{
 const entries=resourceCatalog();
 const chips=resourceAtlasHTML('chips'),status=resourceAtlasHTML('status'),all=resourceAtlasHTML();
 const csv=resourceManifestCSV().split('\r\n').slice(1);
 const sheet=resourceSheetSVG();
 for(const [type,key] of Object.entries(ATTRIBUTE_ICONS)){
  const id='icon/'+key, entry=entries.find(e=>e.id===id);
  assert.ok(entry.groups.includes('chips'),type);
  assert.ok(chips.includes(`data-id="${id}"`));
  assert.ok(resourceSVG(entry).includes(ICON_PATHS[key]));
 }
 for(const effect of Object.values(STATUS_VISUALS)){
  assert.ok(status.includes(`data-id="icon/${effect.icon}"`));
 }
 assert.ok(chips.includes('传说芯片底板'));
 const currency=['coin','gem','crystal'];
 const allowed=new Set([...Object.values(ATTRIBUTE_ICONS),...Object.values(STATUS_VISUALS).map(v=>v.icon),...currency]);
 assert.deepEqual(new Set(entries.filter(e=>e.kind==='icon').map(e=>e.key)),allowed);
 const currencyCards=[...resourceAtlasHTML('currency').matchAll(/data-id="icon\/([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(new Set(currencyCards),new Set(currency));
 assert.equal(entries.length,csv.length);
 for(const {id} of entries){
  assert.equal(csv.filter(row=>row.startsWith(`"${id}",`)).length,1);
  assert.equal(all.split(`data-id="${id}"`).length-1,1);
  assert.equal(sheet.split(`data-resource="${id}"`).length-1,1);
 }
 assert.equal(ASSET_REFERENCE.filter(row=>row.group==='图集').reduce((sum,row)=>sum+row.count,0), entries.length);
});
test('store resource quantities follow actual standard stage rewards across all five progression bands',()=>{
 const s=makeInitialState();let previous=0;
 for(let unlocked=1;unlocked<=5;unlocked++){
  s.unlocked=unlocked;const gold=shopQuote(s,'gold-supply'),crystal=shopQuote(s,'crystal-supply');
  assert.equal(gold.amount,generateReward(s,{world:unlocked-1,tier:1,mode:'gold'},()=>.5).gold*5);
  assert.equal(crystal.amount,generateReward(s,{world:unlocked-1,tier:1,mode:'material'},()=>.5).material*3);
  for(const product of SHOP_PRODUCTS.filter(p=>p.exchange)){const quote=shopQuote(s,product.id),mode=product.resource==='gold'?'gold':'material';assert.equal(quote.amount,generateReward(s,{world:unlocked-1,tier:1,mode},()=>.5)[product.resource]*product.runs);assert.equal(quote.price,product.price);}
  assert.ok(gold.amount>previous);previous=gold.amount;assert.equal(gold.price,30);
 }
});
test('store quotes remain independent of selected hero, weapon, pets, level and previous clear speed',()=>{
 const s=makeInitialState(),quote=shopQuote(s,'gold-supply');selectHero(s,'warrior');s.pet='owl';s.level=100;s.tower.records[1]={bestTime:1,clears:1};assert.deepEqual(shopQuote(s,'gold-supply'),quote);
});
test('resource exchange charges gems and grants only the displayed resource without stage or XP rewards',()=>{
 for(const {id} of SHOP_PRODUCTS.filter(p=>p.exchange)){const s=makeInitialState(),quote=shopQuote(s,id),expected=structuredClone(s);expected.gems-=quote.price;expected[quote.resource]+=quote.amount;
  assert.equal(buyShopProduct(s,id,quote.world).ok,true);assert.deepEqual(s,expected);assert.equal(validateSave(s),true);
 }
});
test('unaffordable, preview-only, unknown and stale-quantity store purchases leave the save untouched',()=>{
 const s=makeInitialState();let before=JSON.stringify(s);for(const id of ['starter-pack','diamonds-small','companion-outfit','unknown']){assert.equal(buyShopProduct(s,id,0).ok,false);assert.equal(JSON.stringify(s),before);}
 const quote=shopQuote(s,'gold-supply');s.unlocked=2;before=JSON.stringify(s);assert.equal(buyShopProduct(s,quote.id,quote.world).ok,false);assert.equal(JSON.stringify(s),before);
 s.gems=0;before=JSON.stringify(s);assert.equal(buyShopProduct(s,quote.id,1).ok,false);assert.equal(JSON.stringify(s),before);
});

test('shop offers only six USD diamond tiers and three sizes for each supply resource',()=>{
 assert.deepEqual([...new Set(SHOP_PRODUCTS.map(p=>p.category))].sort(),['diamonds','resources']);
 const diamonds=SHOP_PRODUCTS.filter(p=>p.category==='diamonds');assert.deepEqual(diamonds.map(p=>p.usd),[1.99,5.99,9.99,29.99,49.99,99.99]);assert.equal(diamonds.length,6);
 for(let i=0;i<diamonds.length;i++){assert.ok(Number.isInteger(diamonds[i].diamonds)&&diamonds[i].diamonds>0);if(i)assert.ok(diamonds[i].diamonds>diamonds[i-1].diamonds);assert.equal(shopQuote(makeInitialState(),diamonds[i].id),null);}
 for(const resource of ['gold','material']){const products=SHOP_PRODUCTS.filter(p=>p.resource===resource);assert.equal(products.length,3);assert.deepEqual(products.map(p=>p.price),[30,90,180]);assert.ok(products.every(p=>p.exchange));}
 assert.equal(new Set(SHOP_PRODUCTS.map(p=>p.id)).size,SHOP_PRODUCTS.length);
});

test('equipment power is intrinsic, finite, improves with grades and counts every affix',()=>{
 const s=makeInitialState();for(const item of s.inventory){assert.ok(Number.isFinite(itemPower(item))&&itemPower(item)>0);assert.ok(itemPower({...item,grade:item.grade+1})>itemPower(item));if(item.affixes.length)assert.ok(itemPower({...item,affixes:[]})<itemPower(item));}
 const before=s.inventory.map(itemPower);selectHero(s,'mage');s.pet='owl';assert.deepEqual(s.inventory.map(itemPower),before);
});
test('temporary warehouse preserves overflow and partial retrieval blocks every battle mode until empty',()=>{
 const s=makeInitialState();while(s.inventory.length<s.bagCapacity)s.inventory.push(createItem(10,1));
 const config={world:0,tier:0,mode:'gear',boss:false},reward=generateReward(s,config,()=>.5);applyReward(s,config,reward);const ids=s.pendingItems.map(i=>i.id);assert.ok(ids.length>1);assert.equal(battleEntryCheck(s).ok,false);
 for(const mode of ['gear','gold','material','chip'])assert.throws(()=>new Battle(null,s,{...config,mode}),/临时仓库/);
 assert.throws(()=>new Battle(null,s,{...config,boss:true}),/临时仓库/);assert.throws(()=>new Battle(null,s,{...config,boss:true,tower:true,floor:1}),/临时仓库/);
 s.inventory.pop();assert.equal(claimPending(s).ok,true);assert.equal(s.inventory.at(-1).id,ids[0]);assert.deepEqual(s.pendingItems.map(i=>i.id),ids.slice(1));assert.equal(battleEntryCheck(s).ok,false);
 const reloaded=migrateSave(JSON.parse(JSON.stringify(s)));assert.equal(validateSave(reloaded),true);assert.equal(battleEntryCheck(reloaded).ok,false);expandBag(reloaded);assert.equal(claimPending(reloaded).ok,true);assert.equal(battleEntryCheck(reloaded).ok,true);assert.ok(ids.every(id=>reloaded.inventory.some(i=>i.id===id)));
});
