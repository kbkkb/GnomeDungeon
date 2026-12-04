import { HEROES,PETS,CHIP_TYPES,CHIP_RARITIES,TOWER_MAX_FLOOR,towerFloorInfo,towerRating,WEAPONS,HERO_WEAPONS,PRESET_COUNT,SHOP_PRODUCTS } from './content.js';
export const SAVE_KEY = 'verdant-hunt-v4';
export const PREVIOUS_SAVE_KEY = 'verdant-hunt-v2';
export const LEGACY_SAVE_KEY = 'verdant-hunt-v1';
export const RARITIES = [
  { name: '普通', color: '#a5b6ac', cap: 5, affixes: 1, multiplier: 1 },
  { name: '精良', color: '#6dd5b2', cap: 10, affixes: 2, multiplier: 1.2 },
  { name: '史诗', color: '#c4a0f5', cap: 15, affixes: 3, multiplier: 1.5 }
];
export const SLOTS = [
  { id:'hat', name:'帽子', type:'armor', main:'hp' }, { id:'coat', name:'衣服', type:'armor', main:'def' },
  { id:'pants', name:'裤子', type:'armor', main:'hp' }, { id:'boots', name:'鞋子', type:'armor', main:'def' },
  { id:'ring1', name:'戒指Ⅰ', type:'jewel', main:'atk' }, { id:'ring2', name:'戒指Ⅱ', type:'jewel', main:'atk' },
  { id:'necklace', name:'项链', type:'jewel', main:'atk' }, { id:'weapon', name:'武器', type:'weapon', main:'atk' }
];
export const AFFIXES = {
  atk: { name:'攻击加成', min:2, max:7 }, hp: { name:'生命加成', min:3, max:9 }, def: { name:'防御加成', min:3, max:9 },
  crit: { name:'暴击率', min:1.5, max:5 }, speed: { name:'攻击速度', min:2, max:6 }, cdr: { name:'冷却缩减', min:1, max:4 },
  mana: { name:'法力上限', min:3, max:9 }, efficiency: { name:'技能效益', min:2, max:5 }, range: { name:'攻击范围', min:2, max:6 }, pen: { name:'穿甲', min:2, max:5 },
  skillDamage: { name:'技能伤害', min:4, max:8 }
};
export const WORLDS = [
  { name:'青苔遗庭', subtitle:'MOSSBOUND GARDENS', cap:20, boss:'苔冠守卫', color:'#85caa5', desc:'穿过旧日庭院，在苔痕与遗物之间寻找新的力量。' },
  { name:'暮影密林', subtitle:'TWILIGHT WOODS', cap:40, boss:'暮影树王', color:'#83b2e2', desc:'微光隐没于枝叶深处，更强的猎物正在等待。' },
  { name:'苍月遗迹', subtitle:'MOONFALL RUINS', cap:60, boss:'苍月执卫', color:'#baabdf', desc:'月色照亮破碎的石阶，远古守卫再次苏醒。' },
  { name:'赤砂边境', subtitle:'EMBER FRONTIER', cap:80, boss:'赤砂巨像', color:'#dfa981', desc:'越过炽热的边境，挑战坚不可摧的巨像。' },
  { name:'星陨圣所', subtitle:'STARFALL SANCTUM', cap:100, boss:'星陨领主', color:'#e0cc87', desc:'旅途的尽头，迎接星辉之下的最终试炼。' }
];
export const MODES = {
  gear: { name:'装备狩猎', en:'EQUIPMENT HUNT', icon:'sword', desc:'搜寻遗落的武装，发现下一件心仪装备。', reward:'装备 · 升阶材料' },
  gold: { name:'金币委托', en:'GOLD CONTRACT', icon:'coin', desc:'清理庭院中的魔物，领取丰厚的猎人报酬。', reward:'大量金币' },
  material: { name:'晶矿采集', en:'CRYSTAL EXPEDITION', icon:'crystal', desc:'击退矿脉附近的敌人，收集装备升阶晶核。', reward:'大量升阶晶核' },
  chip: { name:'芯片回收', en:'MODULE RECOVERY', icon:'chip', desc:'回收古代装置的核心，强化你的灵伴。', reward:'灵伴芯片' }
};
export const TIERS = ['巡游', '狩猎', '险境', '绝境'];
export const MAIN_NAMES = { atk:'攻击', hp:'生命', def:'防御' };
const prefixes = ['旅风', '青枝', '苍翠', '暮林', '巡星', '夜枭'];
const suffixes = {hat:'兜帽',coat:'猎装',pants:'长裤',boots:'行靴',ring:'指环',necklace:'吊坠',bracelet:'护腕'};
export const round = n => Math.round(n * 10) / 10;
export function uid() { return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`; }
export function itemSlot(item) { return SLOTS.find(s => s.id === item.slot || (item.slot === 'ring' && s.id === 'ring1')); }
export function createItem(level, rarity, slot = null, rng = Math.random, weaponType=null, heroId='ranger') {
  slot = slot || ['hat','coat','pants','boots','ring','necklace','weapon'][Math.floor(rng() * 7)];
  if(slot==='weapon'){const types=allowedWeaponTypes(heroId);weaponType=weaponType||types[Math.floor(rng()*types.length)];}
  const keys = Object.keys(AFFIXES), affixes = [];
  for (let i = 0; i < RARITIES[rarity].affixes; i++) {
    const key = keys.splice(Math.floor(rng() * keys.length), 1)[0];
    affixes.push({ key, value: rollAffix(key, rarity, rng), locked:false });
  }
  return { id:uid(), name:`${prefixes[Math.floor(rng()*prefixes.length)]}${slot==='weapon'?WEAPONS[weaponType].name:suffixes[slot]}`, slot,...(slot==='weapon'?{weaponType}:{}), level:Math.max(1,Math.min(100,level)), rarity, grade:0, locked:false, affixes, created:Date.now() };
}
function rollAffix(key, rarity, rng) { const a=AFFIXES[key]; return round(a.min + rng()*(a.max-a.min)); }
export function mainValue(item, grade = item.grade) {
  const main=itemSlot(item).main;
  const value=item.slot==='weapon'?12+item.level*1.05:main==='hp'?65+item.level*9:main==='def'?4+item.level*.65:3+item.level*.4;
  return round(value*RARITIES[item.rarity].multiplier*(1+grade*.06));
}
export function affixValue(affix, grade) { return round(affix.value*(1+grade*.04)); }
export function isEquipped(state, id) { return Object.values(state.equipped).includes(id); }
export function makeInitialState() {
  let seed=91823;
  const rng=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const inventory=[], equipped={};
  for (const slot of SLOTS) {
    const item=createItem(10,1,slot.id.startsWith('ring')?'ring':slot.id,rng);
    item.grade=1; inventory.push(item); equipped[slot.id]=item.id;
  }
  const ring=createItem(12,2,'ring',rng); ring.name='苍翠追猎指环'; ring.affixes=[{key:'crit',value:4.8,locked:false},{key:'speed',value:5.8,locked:false},{key:'pen',value:4.2,locked:false}]; inventory.push(ring);
  for(let i=0;i<23;i++) inventory.push(createItem(7+Math.floor(rng()*6),i%6===0?2:i%3===0?0:1,null,rng));
  const initial={ version:3,presets:Array(PRESET_COUNT).fill(null),tower:{cleared:0,records:{}}, hero:'ranger', pet:'sprout', bagCapacity:60, pendingItems:[], petLoadouts:Object.fromEntries(Object.keys(PETS).map(id=>[id,[null,null,null,null]])), level:12, xp:62, gold:12480, gems:320, material:86, unlocked:1, inventory, equipped, chips:['atk','hp','crit','speed','mana','efficiency','def','pen','cdr','skillDamage'].map((type,i)=>createChip(type,i%3,rng)), settings:{autoSalvage:false,sound:true}, records:{kills:0,bosses:0,runs:0}, highest:[false,false,false,false,false] };
  grantWeaponSamples(initial);return initial;
}
export function xpNeeded(level) { return 65+level*11; }
export function addXp(state, amount) {
  if(state.level>=100){state.xp=0;return 0;}
  state.xp+=amount; let gained=0;
  while(state.level<100 && state.xp>=xpNeeded(state.level)){state.xp-=xpNeeded(state.level);state.level++;gained++;}
  if(state.level===100)state.xp=0;
  return gained;
}
export function stats(state) {
  const base={atk:10+state.level*1.1,hp:220+state.level*17,def:8+state.level*1.3};
  const sums=Object.fromEntries(Object.keys(AFFIXES).map(k=>[k,0]));
  for(const id of Object.values(state.equipped)){
    const item=state.inventory.find(i=>i.id===id);if(!item)continue;
    if(item.slot==='weapon'&&!canUseWeapon(state.hero,item))continue;
    base[itemSlot(item).main]+=mainValue(item);
    for(const a of item.affixes)sums[a.key]+=affixValue(a,item.grade);
  }
  const hero=HEROES[state.hero]||HEROES.ranger,pet=PETS[state.pet]||PETS.sprout;
  base.atk*=hero.attack;base.hp*=hero.health;base.def*=hero.armor;sums[pet.passiveStat]+=pet.passiveValue;
  for(const id of activeChipSlots(state)){const c=state.chips.find(i=>i.id===id);if(c)sums[c.type]+=round(c.value*(1+c.grade*.12));}
  return {atk:Math.round(base.atk*(1+sums.atk/100)),hp:Math.round(base.hp*(1+sums.hp/100)),def:Math.round(base.def*(1+sums.def/100)),crit:Math.min(65,5+sums.crit),speed:hero.speed*equippedWeaponProfile(state).rate*(1+Math.min(100,sums.speed)/100),cdr:Math.min(40,sums.cdr),mana:Math.round(hero.mana*(1+sums.mana/100)),efficiency:Math.min(50,sums.efficiency),range:Math.min(60,sums.range),pen:Math.min(60,sums.pen),skillDamage:round(sums.skillDamage)};
}
export function power(state) {const s=stats(state),w=equippedWeaponProfile(state);return Math.round(s.atk*s.speed*w.damage*8+s.hp*.35/(1-w.reduction)+s.def*3+s.crit*5+s.cdr*5+s.pen*4+(HEROES[state.hero].kit==='ranger'?0:s.skillDamage*5));}
export function equipItem(state,id,slotId=null){
  const item=state.inventory.find(i=>i.id===id);if(!item)return {ok:false,message:'装备不存在'};
  if(item.level>state.level)return {ok:false,message:'角色等级不足'};
  if(item.slot==='weapon'&&!canUseWeapon(state.hero,item))return {ok:false,message:`${HEROES[state.hero].name}无法使用${WEAPONS[item.weaponType]?.name||'此武器'}`};
  const valid=SLOTS.filter(s=>item.slot==='ring'?s.id.startsWith('ring'):s.id===item.slot);
  slotId=slotId||valid[0]?.id;if(!valid.some(s=>s.id===slotId))return {ok:false,message:'装备部位不匹配'};
  if(isEquipped(state,id))return {ok:false,message:'这件装备已穿戴'};
  state.equipped[slotId]=id;return {ok:true,message:'装备已穿戴'};
}
export function upgradeCost(item){return {gold:130+item.level*12+item.grade*90,material:3+item.grade};}
export function upgradeItem(state,id){
  const item=state.inventory.find(i=>i.id===id);if(!item)return {ok:false,message:'装备不存在'};
  if(item.grade>=RARITIES[item.rarity].cap)return {ok:false,message:'已达到该稀有度升阶上限'};
  const cost=upgradeCost(item);if(state.gold<cost.gold||state.material<cost.material)return {ok:false,message:'金币或升阶晶核不足'};
  state.gold-=cost.gold;state.material-=cost.material;item.grade++;return {ok:true,message:`升阶成功 · +${item.grade}`};
}
export function reforgeCost(item){return {gold:180+item.level*10,material:2+item.affixes.filter(a=>a.locked).length*4};}
export function reforgeItem(state,id,rng=Math.random){
  const item=state.inventory.find(i=>i.id===id);if(!item)return {ok:false,message:'装备不存在'};
  if(item.affixes.every(a=>a.locked))return {ok:false,message:'至少解锁一条词条才能洗练'};
  const cost=reforgeCost(item);if(state.gold<cost.gold||state.material<cost.material)return {ok:false,message:'金币或洗练晶核不足'};
  state.gold-=cost.gold;state.material-=cost.material;
  const used=new Set(item.affixes.filter(a=>a.locked).map(a=>a.key));
  item.affixes=item.affixes.map(a=>{if(a.locked)return a;const keys=Object.keys(AFFIXES).filter(k=>!used.has(k));const key=keys[Math.floor(rng()*keys.length)];used.add(key);return {key,value:rollAffix(key,item.rarity,rng),locked:false};});
  return {ok:true,message:'洗练完成 · 已保留锁定词条'};
}
export function salvageValue(item){return {gold:25+item.level*3+item.rarity*40,material:1+item.rarity*2+Math.floor(item.grade*(3+(item.grade-1)/2)*.8)};}
export function salvageItems(state,ids){
  const unique=new Set(ids),removed=state.inventory.filter(i=>unique.has(i.id)&&!isItemProtected(state,i.id));
  let gold=0,material=0;for(const item of removed){const value=salvageValue(item);gold+=value.gold;material+=value.material;}
  const removeIds=new Set(removed.map(i=>i.id));state.inventory=state.inventory.filter(i=>!removeIds.has(i.id));state.gold+=gold;state.material+=material;
  return {ok:removed.length>0,count:removed.length,gold,material,message:removed.length?`分解 ${removed.length} 件 · 获得 ${gold} 金币、${material} 晶核`:'没有可分解的装备，已保护锁定、穿戴和方案引用装备'};
}
export function armorMultiplier(defense,level,pen=0){const effective=Math.max(0,defense*(1-Math.min(100,Math.max(0,pen))/100));return (80+level*4)/(80+level*4+effective);}
export function generateReward(state,config,rng=Math.random){
  const world=Math.max(0,Math.min(4,config.world)),tier=config.boss?0:Math.max(0,Math.min(3,config.tier));
  const mode=config.mode;
  const reward={...resourceRewardAmounts({...config,world,tier}),items:[],chips:[],newWorld:false,levels:0};
  if(mode==='gear'||config.boss){
    const count=config.boss?3:2+(rng()<tier*.2?1:0);
    for(let i=0;i<count;i++){
      const n=rng(),rarity=config.boss&&i===0?2:n<.07+tier*.045+world*.025?2:n<.55+tier*.07?1:0;
      const ceiling=Math.min(state.level,WORLDS[world].cap);
      reward.items.push(createItem(Math.max(1,ceiling-Math.floor(rng()*3)),rarity,null,rng,null,state.hero));
    }
  }
  if(mode==='chip'){const keys=Object.keys(CHIP_TYPES),rarity=rollChipRarity(world,tier,rng);reward.chips.push(createChip(keys[Math.floor(rng()*keys.length)],rarity,rng));}
  return reward;
}
export function applyReward(state,config,reward){
  state.gold+=reward.gold;state.material+=reward.material;reward.levels=addXp(state,reward.xp);
  for(const item of reward.items){
    if(state.settings.autoSalvage&&item.rarity===0){const v=salvageValue(item);state.gold+=v.gold;state.material+=v.material;item.autoSalvaged=true;}
    else if(state.inventory.length<state.bagCapacity) state.inventory.push(item);
    else {state.pendingItems.push(item);item.pending=true;}
  }
  state.chips.push(...reward.chips);state.records.runs++;
  if(config.boss){state.records.bosses++;const first=!state.highest[config.world];state.highest[config.world]=true;if(first){state.gems+=50;reward.gems=50;}if(config.world+1<5&&state.unlocked<config.world+2){state.unlocked=config.world+2;reward.newWorld=true;}}
  return reward;
}
export function validateSave(s){
  if(!s||s.version!==3||!Number.isInteger(s.level)||s.level<1||s.level>100||!Array.isArray(s.inventory)||!Array.isArray(s.chips)||!s.petLoadouts||!HEROES[s.hero]||!PETS[s.pet]||!Number.isInteger(s.bagCapacity)||s.bagCapacity<60||s.bagCapacity>600||!Array.isArray(s.pendingItems)||!s.equipped||!s.settings||!s.records||!Array.isArray(s.highest)||s.highest.length!==5)return false;
  if(!Array.isArray(s.presets)||s.presets.length!==PRESET_COUNT)return false;
  if(!['gold','gems','material','xp'].every(k=>Number.isFinite(s[k])&&s[k]>=0)||!Number.isInteger(s.unlocked)||s.unlocked<1||s.unlocked>5)return false;
  const ids=new Set();
  for(const i of [...s.inventory,...s.pendingItems]){if(!i||typeof i.id!=='string'||ids.has(i.id)||!itemSlot(i)||!Number.isInteger(i.level)||i.level<1||i.level>100||!Number.isInteger(i.rarity)||!RARITIES[i.rarity]||!Number.isInteger(i.grade)||i.grade<0||i.grade>RARITIES[i.rarity].cap||!Array.isArray(i.affixes)||i.affixes.length!==RARITIES[i.rarity].affixes)return false;if(i.slot==='weapon'&&!WEAPONS[i.weaponType])return false;ids.add(i.id);if(!i.affixes.every(a=>AFFIXES[a.key]&&Number.isFinite(a.value)&&a.value>=0&&a.value<=100))return false;}
  const worn=new Set();for(const slot of SLOTS){const id=s.equipped[slot.id];if(id==null)continue;const i=s.inventory.find(x=>x.id===id);if(!i||worn.has(id)||(i.slot==='ring'?!slot.id.startsWith('ring'):i.slot!==slot.id))return false;if(i.slot==='weapon'&&!canUseWeapon(s.hero,i))return false;worn.add(id);}
  for(const preset of s.presets){if(preset===null)continue;if(!validPresetShape(preset))return false;}
  const chipIds=new Set();for(const c of s.chips){if(!c||typeof c.id!=='string'||chipIds.has(c.id)||!AFFIXES[c.type]||!Number.isFinite(c.value)||c.value<0||!Number.isInteger(c.grade)||c.grade<0||!CHIP_RARITIES[c.rarity]||c.grade>CHIP_RARITIES[c.rarity].cap)return false;chipIds.add(c.id);}
  const installed=[];for(const slots of Object.values(s.petLoadouts)){if(!Array.isArray(slots)||slots.length!==4)return false;installed.push(...slots.filter(Boolean));}
  if(!Object.keys(PETS).every(id=>Array.isArray(s.petLoadouts[id])))return false;
  if(!s.tower||!Number.isInteger(s.tower.cleared)||s.tower.cleared<0||s.tower.cleared>TOWER_MAX_FLOOR||!s.tower.records||Array.isArray(s.tower.records))return false;
  for(const [floor,r]of Object.entries(s.tower.records)){if(!/^\d+$/.test(floor)||Number(floor)<1||Number(floor)>s.tower.cleared||!r||!Number.isFinite(r.bestTime)||r.bestTime<=0||r.bestTime>150||!Number.isInteger(r.clears)||r.clears<1)return false;}
  return installed.every(id=>chipIds.has(id))&&new Set(installed).size===installed.length;
}


export function activeChipSlots(state){return state.petLoadouts[state.pet];}
export function chipOwner(state,id){return Object.keys(state.petLoadouts).find(p=>state.petLoadouts[p].includes(id));}
export function createChip(type,rarity=0,rng=Math.random){const r=CHIP_RARITIES[rarity];return {id:uid(),name:CHIP_TYPES[type]+'模块',type,rarity,value:round(r.min+(r.max-r.min)*rng()),grade:0};}
export function chipValue(c){return round(c.value*(1+c.grade*.12));}
export function installChip(state,id,index,confirmed=false){
 const c=state.chips.find(c=>c.id===id);if(!c||!Number.isInteger(index)||index<0||index>3)return {ok:false,message:'请选择有效芯片与槽位'};
 if(chipOwner(state,id))return {ok:false,message:'已安装芯片不能转移或卸下'};
 const slots=activeChipSlots(state),old=slots[index];if(old&&!confirmed)return {ok:false,needsConfirmation:true,message:'替换将永久销毁原芯片及其升阶投入'};
 if(old)state.chips=state.chips.filter(c=>c.id!==old);slots[index]=id;return {ok:true,message:old?'旧芯片已销毁，新芯片已安装':'芯片已安装并绑定当前灵伴'};
}
export function upgradeChip(state,id){const c=state.chips.find(c=>c.id===id);if(!c)return {ok:false,message:'芯片不存在'};if(c.grade>=CHIP_RARITIES[c.rarity].cap)return {ok:false,message:'已达该品质升阶上限'};const gold=300+c.grade*150,material=4+c.grade;if(state.gold<gold||state.material<material)return {ok:false,message:'金币或晶核不足'};state.gold-=gold;state.material-=material;c.grade++;return {ok:true,message:`模块升阶成功 · +${c.grade}`};}
export function affixRange(a,grade){const f=1+grade*.04;return [round(AFFIXES[a.key].min*f),round(AFFIXES[a.key].max*f)];}
export function expansionCost(state){return 50+Math.max(0,(state.bagCapacity-60)/30)*25;}
export function expandBag(state){if(state.bagCapacity>=600)return {ok:false,message:'仓库已达 600 格上限'};const cost=expansionCost(state);if(state.gems<cost)return {ok:false,message:'钻石不足'};state.gems-=cost;state.bagCapacity+=30;return {ok:true,message:`仓库已扩容至 ${state.bagCapacity} 格`};}
export function claimPending(state){const count=Math.min(state.pendingItems.length,Math.max(0,state.bagCapacity-state.inventory.length));state.inventory.push(...state.pendingItems.splice(0,count));return {ok:count>0,message:count?`已取回 ${count} 件装备${state.pendingItems.length?'，临时仓库剩余 '+state.pendingItems.length+' 件':''}`:state.pendingItems.length?'背包空间不足，请分解或扩容':'临时仓库为空'};}
export function migrateSave(old){
 if(!old||![1,2,3].includes(old.version))return old;
 const s=structuredClone(old);
 if(s.version===1){s.version=2;s.hero='ranger';s.pet='sprout';s.bagCapacity=Math.min(600,Math.max(60,Math.ceil(s.inventory.length/30)*30));s.pendingItems=s.inventory.splice(s.bagCapacity);s.petLoadouts=Object.fromEntries(Object.keys(PETS).map(id=>[id,[null,null,null,null]]));s.petLoadouts.sprout=[...(s.chipSlots||[]),null,null].slice(0,4);delete s.chipSlots;
 for(const c of s.chips||[]){c.rarity=c.grade>6||c.value>8?2:c.grade>3||c.value>5?1:0;}
 }
 if(s.version===2){
  const defaultType=allowedWeaponTypes(s.hero)[0];
  for(const item of [...s.inventory,...(s.pendingItems||[])])if(item.slot==='bracelet'){item.slot='weapon';item.weaponType=defaultType;item.name=item.name.replace(/护腕$/,'')+WEAPONS[defaultType].name;}
  if(s.equipped){s.equipped.weapon=s.equipped.weapon||s.equipped.bracelet||null;delete s.equipped.bracelet;}
  s.version=3;s.presets=Array(PRESET_COUNT).fill(null);grantWeaponSamples(s);
 }
 if(s.petLoadouts&&typeof s.petLoadouts==='object'){for(const id of Object.keys(PETS))if(!Object.hasOwn(s.petLoadouts,id))s.petLoadouts[id]=[null,null,null,null];}
 if(!Object.hasOwn(s,'tower'))s.tower={cleared:Math.min(TOWER_MAX_FLOOR,Math.max(0,(s.unlocked-1)*4)),records:{}};
 return s;
}

export function claimChipSamples(state){
 if(state.chipSampleVersion===2)return {ok:false,message:'本存档已领取验证芯片样本'};
 const start=state.chipSamplesClaimed?3:0,types=Object.keys(CHIP_TYPES);let count=0;
 for(let rarity=start;rarity<CHIP_RARITIES.length;rarity++)for(let i=0;i<3;i++){state.chips.push(createChip(types[(rarity*3+i)%types.length],rarity,()=>.5));count++;}
 state.chipSamplesClaimed=true;state.chipSampleVersion=2;return {ok:true,message:start?'已补领 3 枚金色传说芯片，原芯片与绑定保留':`已领取 ${count} 枚验证芯片，四种品质各 3 枚`};
}
function rollChipRarity(world,tier,rng){const n=rng();return n<.01+world*.005+tier*.01?3:n<.07+tier*.045+world*.025?2:n<.55+tier*.07?1:0;}


export function canChallengeTower(state,floor){return Number.isInteger(floor)&&floor>=1&&floor<=TOWER_MAX_FLOOR&&floor<=state.tower.cleared+1;}
export function towerRewardPreview(state,floor,seconds=150){
 const rating=towerRating(seconds),first=floor>state.tower.cleared,info=towerFloorInfo(floor);
 return {gold:Math.round((220+floor*65)*rating.multiplier),material:Math.round((5+floor*2)*rating.multiplier),xp:80+floor*20,gems:first?(info.checkpoint?50:20):0,first,rank:rating.rank,multiplier:rating.multiplier,checkpoint:info.checkpoint};
}
export function completeTower(state,floor,report,rng=Math.random){
 if(!report?.won||!canChallengeTower(state,floor)||!Number.isFinite(report.time)||report.time<=0||report.time>150)return {ok:false,message:'未通关或层数不可挑战'};
 const info=towerFloorInfo(floor),preview=towerRewardPreview(state,floor,report.time),previous=state.tower.records[floor],best=previous?.bestTime??Infinity;
 const reward={...preview,items:[],chips:[],newWorld:false,levels:0,floor,time:round(report.time),record:report.time<best,previousBest:Number.isFinite(best)?best:null};
 if(preview.first){const level=Math.min(state.level,(info.world+1)*20);reward.items.push(createItem(Math.max(1,level),2,null,rng,null,state.hero));}
 if(info.checkpoint){const types=Object.keys(CHIP_TYPES),rarity=preview.first?2:rollChipRarity(info.world,info.step,rng);reward.chips.push(createChip(types[Math.floor(rng()*types.length)],rarity,rng));}
 applyReward(state,{world:info.world,tier:info.step,mode:'tower',boss:false},reward);
 state.gems+=preview.gems;state.records.bosses++;state.tower.cleared=Math.max(state.tower.cleared,floor);state.tower.records[floor]={bestTime:Math.min(best,report.time),clears:(previous?.clears||0)+1,hero:report.time<best?state.hero:previous.hero,pet:report.time<best?state.pet:previous.pet};
 if(info.checkpoint){state.highest[info.world]=true;const next=Math.min(5,info.world+2);if(state.unlocked<next){state.unlocked=next;reward.newWorld=true;}}
 return {ok:true,reward};
}

export function allowedWeaponTypes(heroId){const h=HEROES[heroId];return h?.weapons||HERO_WEAPONS[h?.kit||heroId]||HERO_WEAPONS.ranger;}
export function canUseWeapon(heroId,item){return item.slot!=='weapon'||allowedWeaponTypes(heroId).includes(item.weaponType);}
export function equippedWeapon(state){return state.inventory.find(i=>i.id===state.equipped.weapon&&i.slot==='weapon'&&canUseWeapon(state.hero,i))||null;}
export function equippedWeaponProfile(state){const item=equippedWeapon(state),base=WEAPONS[item?.weaponType||allowedWeaponTypes(state.hero)[0]];return item?base:{...base,reduction:0,basic:true};}
export function grantWeaponSamples(state){
 if(state.weaponSamplesGranted)return;
 for(const type of Object.keys(WEAPONS)){if(state.inventory.some(i=>i.slot==='weapon'&&i.weaponType===type)||(state.pendingItems||[]).some(i=>i.slot==='weapon'&&i.weaponType===type))continue;
  const item=createItem(Math.min(12,state.level),1,'weapon',()=>.5,type);item.name='试作'+WEAPONS[type].name;
  if(state.inventory.length<state.bagCapacity)state.inventory.push(item);else state.pendingItems.push(item);
 }
 state.weaponSamplesGranted=true;
}
export function selectHero(state,heroId){
 if(!HEROES[heroId])return {ok:false,message:'角色不存在'};
 const current=state.inventory.find(i=>i.id===state.equipped.weapon);state.hero=heroId;
 if(!current||!canUseWeapon(heroId,current)||current.level>state.level){
  const candidates=state.inventory.filter(i=>i.slot==='weapon'&&i.level<=state.level&&canUseWeapon(heroId,i)).sort((a,b)=>mainValue(b)-mainValue(a));state.equipped.weapon=candidates[0]?.id||null;
 }
 const item=equippedWeapon(state);return {ok:true,message:`${HEROES[heroId].name}已出战 · ${item?'使用'+WEAPONS[item.weaponType].name:'使用基础武器，暂无装备属性'}，其余配装与宠物保持共享`};
}
export function presetReferences(state,id){return (state.presets||[]).flatMap((p,index)=>p&&Object.values(p.equipped).includes(id)?[{index,name:p.name}]:[]);}
export function isItemProtected(state,id){const item=state.inventory.find(i=>i.id===id);return !!item&&(item.locked||isEquipped(state,id)||presetReferences(state,id).length>0);}
export function validPresetShape(preset){return !!preset&&typeof preset.name==='string'&&preset.name.trim().length>0&&preset.name.length<=20&&!!HEROES[preset.hero]&&!!PETS[preset.pet]&&preset.equipped&&typeof preset.equipped==='object'&&SLOTS.every(slot=>preset.equipped[slot.id]===null||typeof preset.equipped[slot.id]==='string');}
export function checkPreset(state,preset){
 if(!validPresetShape(preset))return {ok:false,message:'配装方案数据不完整'};
 const used=new Set();for(const slot of SLOTS){const id=preset.equipped[slot.id];if(id===null)continue;const item=state.inventory.find(i=>i.id===id);if(!item)return {ok:false,message:`${slot.name}所引用的装备不在仓库，请领取或重新保存方案`};
 if(used.has(id))return {ok:false,message:'同一装备不能占据两个槽位'};used.add(id);
 if(item.slot==='ring'?!slot.id.startsWith('ring'):item.slot!==slot.id)return {ok:false,message:'装备部位不匹配'};
 if(item.level>state.level)return {ok:false,message:'角色等级不足，无法应用此方案'};
 if(!canUseWeapon(preset.hero,item))return {ok:false,message:'方案角色与武器类型不匹配'};
 }return {ok:true};
}
export function savePreset(state,index,name,overwrite=false){
 if(!Number.isInteger(index)||index<0||index>=PRESET_COUNT)return {ok:false,message:'无效方案栏位'};
 name=String(name||'').trim().slice(0,20);if(!name)return {ok:false,message:'请输入方案名称'};
 if(state.presets[index]&&!overwrite)return {ok:false,needsConfirmation:true,message:'该栏位已有方案'};
 const preset={name,hero:state.hero,pet:state.pet,equipped:Object.fromEntries(SLOTS.map(s=>[s.id,state.equipped[s.id]||null]))};const check=checkPreset(state,preset);if(!check.ok)return check;
 state.presets[index]=preset;return {ok:true,message:`方案「${name}」已保存`};
}
export function applyPreset(state,index){
 const preset=state.presets[index],check=checkPreset(state,preset);if(!check.ok)return check;
 state.hero=preset.hero;state.pet=preset.pet;state.equipped={...preset.equipped};return {ok:true,message:`已应用「${preset.name}」`};
}
export function deletePreset(state,index){if(!Number.isInteger(index)||index<0||index>=PRESET_COUNT||!state.presets[index])return {ok:false,message:'方案不存在'};state.presets[index]=null;return {ok:true,message:'方案已清空，装备与宠物均保留'};}
export function matchesPreset(state,preset){return !!preset&&preset.hero===state.hero&&preset.pet===state.pet&&SLOTS.every(s=>(state.equipped[s.id]||null)===preset.equipped[s.id]);}

export function resourceRewardAmounts({world,tier,mode,boss=false}){
 const w=Math.max(0,Math.min(WORLDS.length-1,world)),t=boss?0:Math.max(0,Math.min(TIERS.length-1,tier)),factor=(1+w*.7)*(1+t*.45);
 return {gold:Math.round((mode==='gold'?650:140)*factor),material:Math.round((mode==='material'?12:3)*factor),xp:Math.round((boss?220:65)*factor)};
}
export function shopQuote(state,id){
 const product=SHOP_PRODUCTS.find(p=>p.id===id);if(!product?.exchange)return null;
 const world=state.unlocked-1,tier=1,mode=product.resource==='gold'?'gold':'material';
 return {id:product.id,name:product.name,resource:product.resource,amount:resourceRewardAmounts({world,tier,mode})[product.resource]*product.runs,price:product.price,runs:product.runs,world,tier};
}
export function buyShopProduct(state,id,quotedWorld){
 const quote=shopQuote(state,id);if(!quote)return {ok:false,message:'此商品仅作展示，尚未开放购买'};
 if(quote.world!==quotedWorld)return {ok:false,message:'补给标准已更新，请重新查看商品数量'};
 if(state.gems<quote.price)return {ok:false,message:'钻石不足'};
 state.gems-=quote.price;state[quote.resource]+=quote.amount;
 return {ok:true,message:`${quote.name}已到账 · +${quote.amount.toLocaleString('en-US')} ${quote.resource==='gold'?'金币':'晶核'}`};
}

export function itemPower(item){
 const weights={atk:8,hp:.35,def:3},affixWeights={atk:8,hp:3.5,def:3,crit:5,speed:8,cdr:5,mana:2,efficiency:4,range:3,pen:4,skillDamage:5},weapon=item.slot==='weapon'?WEAPONS[item.weaponType]:null;
 const base=mainValue(item)*weights[itemSlot(item).main]*(weapon?weapon.rate*weapon.damage:1);
 return Math.round(base+item.affixes.reduce((sum,a)=>sum+affixValue(a,item.grade)*affixWeights[a.key],0)+(weapon?.reduction||0)*300);
}
export function battleEntryCheck(state){return state.pendingItems.length?{ok:false,message:`临时仓库还有 ${state.pendingItems.length} 件装备，请全部取回后再出征`}:{ok:true};}
