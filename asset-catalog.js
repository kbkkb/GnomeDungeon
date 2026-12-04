import { ICON_PATHS,icon,gearArt,weaponArt,chipBackplate,statusBackplate,statusBadge,heroArt,companionArt,forestArt } from './art.js';
import { HEROES,PETS,CHIP_TYPES,ATTRIBUTE_ICONS,STATUS_VISUALS,STATUS_PLATES,CHIP_PLATES,WEAPONS } from './content.js';
import { AFFIXES, RARITIES } from './model.js';

export const RESOURCE_GROUPS={all:'全部资源',equipment:'全部装备',weapons:'武器',chips:'芯片',status:'Buff / Debuff',currency:'基础货币',portraits:'角色与场景'};
const xml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SLOT_NAMES={hat:'帽子',coat:'衣服',pants:'裤子',boots:'鞋子',ring:'戒指',necklace:'项链'};
const CURRENCY_ICONS={coin:'金币',gem:'钻石',crystal:'晶核'};
function gameplayIcons(){
 const icons=new Map();
 function add(key,group,name,use){
  if(!icons.has(key))icons.set(key,{id:`icon/${key}`,kind:'icon',key,name,group,groups:[],uses:[],source:`art.js · ICON_PATHS['${key}']`});
  const entry=icons.get(key);
  if(!entry.groups.includes(group))entry.groups.push(group);
  entry.uses.push(use);
 }
 for(const [key,name] of Object.entries(CURRENCY_ICONS))add(key,'currency',name,name+'余额与消耗');
 for(const [type,name] of Object.entries(CHIP_TYPES)){
  add(ATTRIBUTE_ICONS[type],'chips',AFFIXES[type].name,name+'芯片 · '+AFFIXES[type].name);
 }
 for(const status of Object.values(STATUS_VISUALS)){
  add(status.icon,'status',status.name,status.name+' · '+status.usage);
 }
 return Array.from(icons.values(),({uses,...entry})=>({...entry,reuse:uses.join('；')}));
}
export function resourceCatalog(){
 const entries=[];
 for(const [slot,name] of Object.entries(SLOT_NAMES)){
  entries.push({id:`equipment/${slot}`, group:'equipment', kind:'gear', slot, name, source:`art.js · gearArt('${slot}')`, reuse:slot==='ring'?'两个戒指栏位与三档品质共用画稿':'三档品质共用画稿，按品质着色'});
 }
 for(const w of Object.values(WEAPONS)){
  entries.push({id:`weapon/${w.id}`, group:'weapons', kind:'weapon', type:w.id, name:w.name, source:`art.js · weaponArt('${w.id}')`, reuse:`${HEROES[w.hero].role}武器；三档品质共用画稿`});
 }
 for(const [rarity,plate] of CHIP_PLATES.entries()){
  entries.push({id:`chip/plate/${plate.id}`,group:'chips',kind:'chip-plate',rarity,name:plate.name,source:`art.js · chipBackplate(${rarity})`,reuse:'所有芯片属性共用此品质底板'});
 }
 for(const [type,plate] of Object.entries(STATUS_PLATES)){
  entries.push({id:`status/plate/${type}`,group:'status',kind:'plate',type,name:plate.name,source:`art.js · statusBackplate('${type}')`,reuse:'玩家、小怪、首领共用'});
 }
 entries.push(...gameplayIcons());
 for(const h of Object.values(HEROES))entries.push({id:`portrait/hero/${h.id}`,group:'portraits',kind:'hero',key:h.art||h.kit||h.id,name:`${h.name} · 角色立绘`,source:`art.js · heroArt('${h.art||h.kit||h.id}')`,reuse:'角色装备页、收藏选择、角色图鉴共用'});
 for(const p of Object.values(PETS))entries.push({id:`portrait/pet/${p.id}`,group:'portraits',kind:'pet',key:p.art||p.id,name:`${p.name} · 宠物立绘`,source:`art.js · companionArt('${p.art||p.id}')`,reuse:'宠物页、收藏选择、宠物图鉴共用'});
 entries.push({id:'scene/forest',group:'portraits',kind:'scene',name:'青苔遗庭 · 出征背景',source:'art.js · forestArt()',reuse:'出征页使用；实际战斗场地由 Canvas 绘制，并非此背景图'});
 return entries;
}
const artCounts={gear:'防具与饰品画稿',weapon:'武器画稿','chip-plate':'芯片稀有度底板',plate:'状态底板',icon:'芯片、状态与货币图标',hero:'角色立绘',pet:'宠物立绘',scene:'出征场景'};
const catalog=resourceCatalog();
export const ASSET_REFERENCE=[
 ...Object.entries(artCounts).map(([kind,name])=>{
  const assets=catalog.filter(e=>e.kind===kind);
  return {group:'图集',name,count:assets.length,note:kind==='icon'?'芯片、增益／减益和三种货币按图标去重计数':'按资源图集中的独立画稿计数'};
 }),
 {group:'角色',name:'战斗动作组',count:Object.keys(HEROES).length*6,note:`${Object.keys(HEROES).length} 名角色 × 6 组动作`},
 {group:'宠物',name:'宠物战斗动作组',count:Object.keys(PETS).length*3,note:`${Object.keys(PETS).length} 只宠物 × 3 组动作`},
 {group:'技能',name:'角色 / 宠物技能效果',count:Object.keys(HEROES).length+Object.keys(PETS).length,note:'角色与宠物主动数量之和，持续效果可复用'},
 {group:'战斗',name:'敌人动作组',count:30,note:'2 个小怪 + 4 类首领 × 5 组动作；本版首领复用基础骨架'},
 {group:'战斗',name:'场景与机制',count:8,note:'1 套战场 + 横扫、内圈、外圈、冲锋、落点、十字、虚弱 7 类效果'},
 {group:'界面',name:'主要界面版式',count:10,note:'背包 / 临时仓库 / 出征 / 灵伴 / 商店 / 选择面板 / 配装方案 / 高塔 / 战斗 / 结算；验证图鉴不计正式需求'}
];
export function resourcePreview(asset){
 if(asset.kind==='weapon'||asset.kind==='gear'){
  return `<div class="resource-palettes">${RARITIES.map((rarity,i)=>`<figure>${asset.kind==='weapon'?weaponArt(asset.type,i):gearArt(asset.slot,i)}<figcaption>${rarity.name}</figcaption></figure>`).join('')}</div>`;
 }
 if(asset.kind==='chip-plate')return chipBackplate(asset.rarity);
 if(asset.kind==='plate')return statusBackplate(asset.type);
 if(asset.kind==='hero')return heroArt(asset.key);
 if(asset.kind==='pet')return companionArt(asset.key);
 if(asset.kind==='scene')return forestArt();
 return icon(asset.key);
}
export function resourceSVG(asset){
 let svg;
 if(asset.kind==='weapon')svg=weaponArt(asset.type,asset.rarity ?? 1);
 else if(asset.kind==='gear')svg=gearArt(asset.slot,asset.rarity ?? 1);
 else if(asset.kind==='chip-plate')svg=chipBackplate(asset.rarity);
 else if(asset.kind==='plate')svg=statusBackplate(asset.type);
 else if(asset.kind==='hero')svg=heroArt(asset.key);
 else if(asset.kind==='pet')svg=companionArt(asset.key);
 else if(asset.kind==='scene')svg=forestArt();
 else svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#213f35" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON_PATHS[asset.key]}"/></svg>`;
 if(!svg.includes('xmlns='))svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
 return svg.replace('<svg ','<svg data-resource="'+xml(asset.id)+'" ');
}
const inGroup=(entry,group)=>entry.group===group||entry.groups?.includes(group);
export function resourceManifestCSV(){
 const rows=[['资源编号','分类','名称','渲染来源','复用与用途'],...resourceCatalog().map(e=>[e.id,(e.groups||[e.group]).map(g=>RESOURCE_GROUPS[g]).join('／'),e.name,e.source,e.reuse])];
 return '\ufeff'+rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n');
}
export function resourceSheetSVG(){
 const assets=resourceCatalog(),cols=6,w=216,h=182,pad=24,rows=Math.ceil(assets.length/cols),width=cols*w+pad*2,height=rows*h+112;
 const cards=assets.map((e,index)=>{
  const x=pad+(index%cols)*w,y=88+Math.floor(index/cols)*h,svg=resourceSVG(e).replace(/\sclass="[^"]*"/g,'').replace('<svg ',`<svg x="${x+60}" y="${y+12}" width="88" height="88" `);
  return `<g><rect x="${x}" y="${y}" width="${w-12}" height="${h-12}" rx="8" fill="#fafbf4" stroke="#d9e2ce"/>${svg}<text x="${x+10}" y="${y+119}" font-size="11" fill="#345c43">${xml(e.name)}</text><text x="${x+10}" y="${y+140}" font-size="8" fill="#839774">${xml(e.id)}</text><text x="${x+10}" y="${y+155}" font-size="8" fill="#a1ad93">${xml(RESOURCE_GROUPS[e.group])} · 同源资源</text></g>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#eff2e6"/><g font-family="Microsoft YaHei,Arial,sans-serif"><text x="24" y="35" font-size="22" fill="#234d38">苍翠纪行 · 实际资源图集</text><text x="24" y="61" font-size="11" fill="#819370">${assets.length} 项独立资源 · 相同图标在清单中只列一次</text>${cards}</g></svg>`;
}
export function resourceAtlasHTML(group='all'){
 const all=resourceCatalog();
 const sectionsToShow=Object.entries(RESOURCE_GROUPS).filter(([key])=>key!=='all'&&(group==='all'||group===key));
 const header=`<div class="resource-atlas-heading"><div><h3>游戏实际资源图集</h3><p>共 ${all.length} 项独立资源。按编号制作，共用位置列在同一张卡片上。</p></div><div class="resource-downloads"><button class="btn light" data-action="download-resource-sheet">${icon('download')}完整 SVG 图集</button><button class="btn light" data-action="download-resource-manifest">${icon('download')}资源清单</button></div></div>`;
 const filters=`<div class="resource-filters">${Object.entries(RESOURCE_GROUPS).map(([key,label])=>`<button class="${key===group?'active':''}" data-action="resource-group" data-group="${key}">${label}</button>`).join('')}</div>`;
 const composition=`<section class="status-composition panel"><div><span class="eyebrow">SHARED STATUS COMPONENT</span><h4>两张底板，一套状态组件</h4><p>同一效果图标可用于玩家、小怪和首领。角标只显示层数；扇形遮罩表示时间流逝，名称仅在图鉴标注。</p></div><div class="status-composition-samples"><figure>${statusBackplate('buff')}<figcaption>增益底板</figcaption></figure><figure>${statusBackplate('debuff')}<figcaption>减益底板</figcaption></figure><figure>${icon('bolt')}<figcaption>复用攻速图标</figcaption></figure><figure>${statusBadge({id:'preview-stack',name:'叠层示例',icon:'mark',type:'debuff',count:6})}<figcaption>角标：6层</figcaption></figure><figure>${statusBadge({id:'preview-time',name:'倒计时示例',icon:'bolt',type:'buff',time:1.5,duration:3})}<figcaption>时间剩余50%</figcaption></figure></div><small>角标和倒计时遮罩由界面实时绘制，不需要为每个层数或时间另做贴图。即时回血不产生常驻状态图标。</small></section>`;
 const notices={equipment:'每个部位一张画稿，两个戒指栏位共用。',weapons:'每种武器一张画稿，三档品质由游戏着色。',chips:'四张底板按稀有度区分，属性图标按编号复用。',status:'增益与减益各用一张底板，层数和倒计时由界面绘制。',currency:'金币、钻石、晶核。钻石线稿同时用于储能芯片。',portraits:'角色与宠物头像可从立绘裁切，战场由 Canvas 绘制。'};
 const sections=sectionsToShow.map(([key,label])=>{
  const entries=all.filter(e=>group==='all'?e.group===key:inGroup(e,key));
  const cards=entries.map(e=>`<article class="resource-card resource-${e.kind}"><div class="resource-image">${resourcePreview(e)}</div><div class="resource-card-copy"><h5>${xml(e.name)}</h5><code>${e.id}</code><p>${xml(e.reuse)}</p><small>${xml(e.source)}</small><button class="resource-export" data-action="download-resource" data-id="${e.id}">${icon('download')}导出 SVG</button></div></article>`).join('');
  return `<section class="resource-section"><div class="resource-section-title"><h4>${label}</h4><span>${entries.length} 项</span></div><p class="resource-group-note">${notices[key]}</p><div class="resource-grid">${cards}</div></section>`;
 }).join('');
 return header+filters+(group==='status'?composition:'')+sections;
}
