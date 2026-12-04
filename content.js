export const HEROES = {
 ranger:{id:'ranger',kit:'ranger',name:'岚',title:'疾风游侠',role:'射手',icon:'bow',color:'#78a684',range:180,speed:1.5,attack:1,health:1,armor:1,mana:100,active:'疾风翻滚',cost:25,cooldown:5.5,activeDesc:'沿移动方向翻滚，攻速 +45%，持续 3 秒。',passive:'追猎本能',passiveDesc:'击杀叠加追猎：每层 +2% 射程、+2.5% 伤害，最多 10 层。'},
 mage:{id:'mage',kit:'mage',name:'澪',title:'逐电术师',role:'法师',icon:'bolt',color:'#a697d0',range:165,speed:1.15,attack:1.12,health:.92,armor:.9,mana:120,active:'环流电场',cost:12,cooldown:0,activeDesc:'开关技能：每秒消耗 12 法力，每 0.6 秒电击周围敌人，造成 65% 攻击伤害。',passive:'灵能回路',passiveDesc:'每次击杀恢复 12 法力。法力不足时电场自动关闭，可手动重新开启。'},
 warrior:{id:'warrior',kit:'warrior',name:'铠',title:'断锋卫士',role:'战士',icon:'sword',color:'#bf9973',range:72,speed:1.25,attack:1.2,health:1.3,armor:1.25,mana:100,active:'破印突袭',cost:30,cooldown:6,activeDesc:'向前冲刺，命中路径上的敌人。基础 180% 攻击伤害，每层印记再提升 35%；消耗全部印记并回血。',passive:'战意刻印',passiveDesc:'普攻为目标叠加 1 层印记，上限 6 层；印记本身没有效果。突袭每命中一人回复 3% 最大生命，每层印记额外回复 1.5%。'}
};
export const PETS = {
 sprout:{id:'sprout',name:'芽芽',title:'林间芽灵',species:'芽兔',color:'#a5bc87',accent:'#638b58',icon:'leaf',passive:'青芽祝福',passiveStat:'atk',passiveValue:8,active:'灵伴狂暴',desc:'暴击率 +25%，持续 5 秒。',duration:5,cooldown:15,effect:'crit',value:25},
 owl:{id:'owl',name:'星瞳',title:'守夜智者',species:'月鸮',color:'#aaa4d5',accent:'#655e98',icon:'gem',passive:'静心共鸣',passiveStat:'efficiency',passiveValue:8,active:'灵泉回响',desc:'立即恢复 35 法力，并获得 25% 技能效益，持续 6 秒。',duration:6,cooldown:18,effect:'efficiency',value:25},
 turtle:{id:'turtle',name:'岩团',title:'磐石守护',species:'岩龟',color:'#b4b88a',accent:'#6e8258',icon:'shield',passive:'坚甲守护',passiveStat:'def',passiveValue:12,active:'磐石壁垒',desc:'获得相当于最大生命 30% 的护盾，持续 6 秒。',duration:6,cooldown:20,effect:'shield',value:30},
 fox:{id:'fox',name:'绯尾',title:'疾行伙伴',species:'绯狐',color:'#d6aa86',accent:'#a56c50',icon:'bolt',passive:'轻盈步调',passiveStat:'speed',passiveValue:8,active:'追风号令',desc:'攻击速度 +30%，持续 6 秒。',duration:6,cooldown:18,effect:'speed',value:30},
 moth:{id:'moth',name:'眠羽',title:'柔光医者',species:'绒蛾',color:'#d8c6dc',accent:'#9a7d9d',icon:'heart',passive:'生命微光',passiveStat:'hp',passiveValue:10,active:'愈合鳞粉',desc:'立即恢复 25% 最大生命。',duration:0,cooldown:20,effect:'heal',value:25},
 raven:{id:'raven',name:'墨翎',title:'破甲猎手',species:'影鸦',color:'#8da6b0',accent:'#4a6775',icon:'sword',passive:'锐羽洞察',passiveStat:'pen',passiveValue:8,active:'破甲鸣啼',desc:'穿甲 +30%，持续 6 秒。',duration:6,cooldown:18,effect:'pen',value:30}
};
export const CHIP_TYPES = {atk:'强袭',hp:'坚韧',def:'壁垒',crit:'锐眼',speed:'迅捷',cdr:'回响',mana:'储能',efficiency:'节流',range:'远望',pen:'贯穿',skillDamage:'增幅'};
export const CHIP_RARITIES = [{name:'普通',min:3,max:5,cap:3},{name:'精良',min:5,max:8,cap:6},{name:'史诗',min:8,max:12,cap:10},{name:'传说',min:12,max:16,cap:15}];
export const BAG_PAGE_SIZE=15;
export const ROSTER_PAGE_SIZE=8;
export const TOWER_MAX_FLOOR=20;
export const TOWER_BOSSES=[
 {id:'sentinel',name:'苔冠守卫',title:'遗庭的守门者',icon:'shield',color:'#a1b47b',patterns:['left','inner','right','outer'],behavior:'横扫与环形震荡交替，在短暂虚弱时抢攻。'},
 {id:'stalker',name:'荒牙追猎者',title:'追风的猎手',icon:'sword',color:'#d5aa73',patterns:['charge','inner','charge','right'],behavior:'追近目标后直线冲锋，横向走位避开冲锋路线。'},
 {id:'oracle',name:'夜羽祭司',title:'回响的编织者',icon:'gem',color:'#b7a0d6',patterns:['sigils','outer','sigils','inner'],behavior:'在你的落点布下法阵，保持移动，接近安全圈。'},
 {id:'warden',name:'古根领主',title:'盘踞高塔的王',icon:'leaf',color:'#8fb5a5',patterns:['cross','outer','sigils','inner'],behavior:'十字封锁与小怪召唤交替，清理小怪争取输出空间。'}
];
export function towerFloorInfo(floor){
 const f=Math.max(1,Math.min(TOWER_MAX_FLOOR,Math.floor(floor))),world=Math.floor((f-1)/4),step=(f-1)%4;
 return {floor:f,world,step,boss:TOWER_BOSSES[step],scale:Math.pow(1+world*.75,2)*(1+step*.2),level:8+f*4,checkpoint:f%4===0,hp:Math.round(3400*Math.pow(1+world*.75,2)*(1+step*.2))};
}
export const TOWER_RATINGS=[{rank:'S',seconds:45,multiplier:1.5},{rank:'A',seconds:75,multiplier:1.25},{rank:'B',seconds:110,multiplier:1.1},{rank:'C',seconds:150,multiplier:1}];
export function towerRating(seconds){return TOWER_RATINGS.find(r=>seconds<=r.seconds)||TOWER_RATINGS[TOWER_RATINGS.length-1];}
export function collectionGroup(entry,kind){return kind==='hero'?entry.role:entry.group||({crit:'输出',speed:'输出',pen:'输出',shield:'生存',heal:'生存',efficiency:'能量'}[entry.effect]||'辅助');}
export function collectionPage(catalog,kind,{page=0,filter='all',query='',pageSize=ROSTER_PAGE_SIZE}={}){
 const all=Object.values(catalog),groups=[...new Set(all.map(e=>collectionGroup(e,kind)))],term=query.trim().toLowerCase();
 const items=all.filter(e=>(filter==='all'||collectionGroup(e,kind)===filter)&&(!term||[e.name,e.title,e.role,e.species,e.active,e.passive].join(' ').toLowerCase().includes(term)));
 const size=Math.max(1,Math.floor(pageSize)),pages=Math.max(1,Math.ceil(items.length/size)),current=Math.max(0,Math.min(pages-1,Math.floor(page)||0));return {items:items.slice(current*size,(current+1)*size),total:items.length,count:all.length,groups,page:current,pages};
}
export const ATTRIBUTE_ICONS={atk:'sword',hp:'heart',def:'shield',crit:'target',speed:'bolt',cdr:'clock',mana:'gem',efficiency:'efficiency',range:'bow',pen:'pierce',skillDamage:'electric-field'};
export const STATUS_VISUALS={
 attack:{name:'攻击提升',icon:'sword',type:'buff',usage:'芽芽·青芽祝福；敌人·狂怒'},
 vitality:{name:'生命上限',icon:'heart',type:'buff',usage:'眠羽·生命微光'},
 guard:{name:'剑盾守御',icon:'shield',type:'buff',usage:'剑盾武器常驻减伤15%；与防御提升复用盾牌线稿'},
 defense:{name:'防御提升',icon:'shield',type:'buff',usage:'岩团·坚甲守护'},
 efficiency:{name:'技能节能',icon:'efficiency',type:'buff',usage:'星瞳·静心共鸣；灵泉回响'},
 haste:{name:'攻速提升',icon:'bolt',type:'buff',usage:'岚·疾风；绯尾·轻盈步调／追风号令'},
 penetration:{name:'穿甲提升',icon:'pierce',type:'buff',usage:'墨翎·锐羽洞察／破甲鸣啼'},
 pursuit:{name:'追猎叠层',icon:'bow',type:'buff',usage:'岚·追猎本能，角标0–10层'},
 electric:{name:'持续电场',icon:'electric-field',type:'buff',usage:'澪·环流电场，开关常驻态'},
 critical:{name:'暴击提升',icon:'target',type:'buff',usage:'芽芽·灵伴狂暴'},
 barrier:{name:'护盾',icon:'barrier',type:'buff',usage:'岩团·磐石壁垒'},
 marks:{name:'战意印记',icon:'mark',type:'debuff',usage:'战士施加于小怪与首领，角标0–6层'},
 exposed:{name:'易伤破绽',icon:'broken-shield',type:'debuff',usage:'首领机制后3秒破绽'},
 inspired:{name:'鼓舞',icon:'rally',type:'buff',usage:'首领召唤的小怪，持续6秒'}
};
export const STATUS_PLATES={buff:{name:'增益底板',fill:'#234b37',edge:'#9db977',shine:'#c7dba3'},debuff:{name:'减益底板',fill:'#4c283d',edge:'#c98caa',shine:'#e7b1c9'}};
export function petStatusVisual(pet,active=false){
 const key=active?({crit:'critical',efficiency:'efficiency',shield:'barrier',speed:'haste',pen:'penetration',heal:'vitality'}[pet.effect]):({atk:'attack',hp:'vitality',def:'defense',crit:'critical',speed:'haste',mana:'efficiency',efficiency:'efficiency',pen:'penetration',range:'pursuit',cdr:'haste'}[pet.passiveStat]);
 return STATUS_VISUALS[key]||STATUS_VISUALS.attack;
}

export const CHIP_PLATES=[
 {id:'common',name:'普通芯片底板',edge:'#a5b6ac',fill:'#3e5148'},
 {id:'uncommon',name:'精良芯片底板',edge:'#6dd5b2',fill:'#295342'},
 {id:'epic',name:'史诗芯片底板',edge:'#c4a0f5',fill:'#574668'},
 {id:'legendary',name:'传说芯片底板',edge:'#efc660',fill:'#715727'}
];
export const WEAPONS={
 bow:{id:'bow',hero:'ranger',name:'弓箭',short:'强击',pattern:'arrow',rate:.75,damage:1.36,range:205,reduction:0,color:'#b4c58d',desc:'慢速强力箭矢，单次136%攻击，普攻频率×0.75。'},
 pistols:{id:'pistols',hero:'ranger',name:'双枪',short:'速射',pattern:'bullet',rate:1.75,damage:.6,range:180,reduction:0,color:'#e0c195',desc:'双枪交替射击，单发60%攻击，普攻频率×1.75。'},
 staff:{id:'staff',hero:'mage',name:'法杖',short:'贯穿',pattern:'beam',rate:.9,damage:1.05,range:210,width:18,reduction:0,color:'#bdadea',desc:'直线射线贯穿沿途敌人，每个目标105%攻击，普攻频率×0.90。'},
 tome:{id:'tome',hero:'mage',name:'魔法书',short:'范围',pattern:'orb',rate:.8,damage:1.15,range:175,radius:78,reduction:0,color:'#9dcdd0',desc:'法球命中后爆炸，圆形范围造成115%攻击，普攻频率×0.80。'},
 blades:{id:'blades',hero:'warrior',name:'双刀',short:'连斩',pattern:'melee',rate:1.65,damage:.64,range:66,reduction:0,color:'#ddbb96',desc:'快速近战连斩，每次64%攻击，普攻频率×1.65，更快叠加印记。'},
 swordshield:{id:'swordshield',hero:'warrior',name:'剑盾',short:'守御',pattern:'melee',rate:1,damage:1,range:78,reduction:.15,color:'#b8c9a2',desc:'标准攻速与伤害，装备时受到伤害减少15%，与防御减伤乘算。'}
};
export const HERO_WEAPONS={ranger:['bow','pistols'],mage:['staff','tome'],warrior:['swordshield','blades']};
export const PRESET_COUNT=6;

export const SHOP_PRODUCTS=[
 {id:'diamonds-small',category:'diamonds',name:'一小把钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:120,usd:1.99,artCount:1},
 {id:'diamonds-pouch',category:'diamonds',name:'一袋钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:400,usd:5.99,artCount:2},
 {id:'diamonds-box',category:'diamonds',name:'一盒钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:700,usd:9.99,artCount:3},
 {id:'diamonds-chest',category:'diamonds',name:'一匣钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:2200,usd:29.99,artCount:4},
 {id:'diamonds-large',category:'diamonds',name:'一箱钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:4000,usd:49.99,artCount:5},
 {id:'diamonds-vault',category:'diamonds',name:'一大箱钻石',icon:'gem',tone:'mint',label:'钻石充值',diamonds:8500,usd:99.99,artCount:6},
 {id:'gold-supply',category:'resources',name:'小份金币',icon:'coin',tone:'gold',label:'小份补给',resource:'gold',runs:5,price:30,exchange:true,artCount:1},
 {id:'gold-medium',category:'resources',name:'中份金币',icon:'coin',tone:'gold',label:'中份补给',resource:'gold',runs:16,price:90,exchange:true,artCount:3},
 {id:'gold-large',category:'resources',name:'大份金币',icon:'coin',tone:'gold',label:'大份补给',resource:'gold',runs:35,price:180,exchange:true,artCount:6},
 {id:'crystal-supply',category:'resources',name:'小份晶核',icon:'crystal',tone:'violet',label:'小份补给',resource:'material',runs:3,price:30,exchange:true,artCount:1},
 {id:'crystal-medium',category:'resources',name:'中份晶核',icon:'crystal',tone:'violet',label:'中份补给',resource:'material',runs:10,price:90,exchange:true,artCount:3},
 {id:'crystal-large',category:'resources',name:'大份晶核',icon:'crystal',tone:'violet',label:'大份补给',resource:'material',runs:22,price:180,exchange:true,artCount:6}
];
