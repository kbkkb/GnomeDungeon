import { HEROES,PETS,towerFloorInfo,STATUS_VISUALS,petStatusVisual } from './content.js';
import { stats, armorMultiplier, WORLDS,equippedWeaponProfile,battleEntryCheck } from './model.js';
export const ARENA = { width:1000,height:600 };

export const BOSS_CAST_NAMES={left:'左侧横扫',right:'右侧横扫',inner:'近身震荡',outer:'荒野回响',charge:'荒牙突袭',sigils:'夜羽落阵',cross:'古根封锁'};
export const ENEMY_STATUS_DEFS={
 marks:{name:'战意印记',icon:STATUS_VISUALS.marks.icon,type:'debuff',description:'普攻叠加，最多6层；仅标记，破印突袭消耗印记增伤并回血。'},
 exposed:{name:'破绽',icon:STATUS_VISUALS.exposed.icon,type:'debuff',description:'受到伤害提高35%。'},
 inspired:{name:'鼓舞',icon:STATUS_VISUALS.inspired.icon,type:'buff',description:'造成伤害提高20%，移动速度提高15%。'},
 enraged:{name:'狂怒',icon:STATUS_VISUALS.attack.icon,type:'buff',description:'生命低于30%时激活，造成伤害提高20%，持续至战斗结束。'}
};
export function enemyStatuses(enemy,weak=0){
 if(!enemy||enemy.hp<=0)return [];
 const list=[];
 if(enemy.marks>0)list.push({id:'marks',...ENEMY_STATUS_DEFS.marks,count:Math.min(6,enemy.marks),time:null});
 if(enemy.boss&&weak>0)list.push({id:'exposed',...ENEMY_STATUS_DEFS.exposed,time:weak,duration:3});
 if(enemy.inspired>0)list.push({id:'inspired',...ENEMY_STATUS_DEFS.inspired,time:enemy.inspired,duration:6});
 if(enemy.enraged)list.push({id:'enraged',...ENEMY_STATUS_DEFS.enraged,time:null});
 return list;
}
export function enemyDamageMultiplier(enemy){return (enemy.inspired>0?1.2:1)*(enemy.enraged?1.2:1);}

export function hazardContains(h,x,y){
  if(h.type==='left')return x<=h.x;
  if(h.type==='right')return x>=h.x;
  if(h.type==='charge'){const dx=h.tx-h.x,dy=h.ty-h.y,len=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-h.x)*dx+(y-h.y)*dy)/(len||1)));return Math.hypot(x-h.x-dx*t,y-h.y-dy*t)<=h.width/2;}
  if(h.type==='sigils')return h.circles.some(c=>Math.hypot(x-c.x,y-c.y)<=c.radius);
  if(h.type==='cross')return Math.abs(x-h.x)<=h.width/2||Math.abs(y-h.y)<=h.width/2;
  const d=Math.hypot(x-h.x,y-h.y);
  return h.type==='inner'?d<=h.radius:d>=h.radius;
}
export function rollManaCost(efficiency){return 25*(1-Math.min(50,Math.max(0,efficiency))/100);}
export class Battle {
  constructor(canvas,state,config,callbacks={}){
    const entry=battleEntryCheck(state);if(!entry.ok)throw new Error(entry.message);
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.state=state;this.config=config;this.callbacks=callbacks;
    this.hero=HEROES[state.hero]||HEROES.ranger;this.kit=this.hero.kit||this.hero.id;this.tower=config.tower?towerFloorInfo(config.floor):null;this.pet=PETS[state.pet]||PETS.sprout;this.channel=false;this.pulse=0;this.petCd=0;this.petDuration=0;this.shield=0;this.dashSpeed=620;this.weapon=equippedWeaponProfile(state);this.shotIndex=0;this.s=stats(state);this.level=Math.min(100,12+config.world*19);this.scale=this.tower?this.tower.scale:Math.pow(1+config.world*.75,2)*(config.boss?1:1+config.tier*.5);if(this.tower)this.level=this.tower.level;
    this.player={x:500,y:420,hp:this.s.hp,mana:this.s.mana,dirX:0,dirY:-1,roll:0,rollCd:0,buff:0,flash:0,attack:0};
    this.enemies=[];this.projectiles=[];this.effects=[];this.numbers=[];this.time=0;this.wave=0;this.kills=0;this.stacks=0;this.damage=0;this.nextWave=.9;
    this.auto=!config.boss;this.paused=false;this.ended=false;this.destroyed=false;this.keys=new Set();this.joy={x:0,y:0};this.targetMove=null;this.hazard=null;this.lastHazard=null;this.nextHazard=4;this.pattern=0;this.addsAt=11;this.weak=0;this.shake=0;this.hudAt=0;
    this.boss=config.boss?this.spawnBoss():null;this.terrain=this.makeTerrain();this.abort=new AbortController();this.setupInputs();this.resize();
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);
    this.last=performance.now();this.frame=requestAnimationFrame(t=>this.loop(t));
  }
  spawnBoss(){const hp=this.tower?this.tower.hp:5400*this.scale;const b={id:0,x:500,y:215,hp,maxHp:hp,def:40+this.config.world*30,radius:49,boss:true,enraged:false,flash:0,attack:4};this.enemies.push(b);return b;}
  spawnWave(){this.wave++;for(let i=0;i<5;i++)this.spawnEnemy(i);this.callbacks.wave?.(this.wave);}
  spawnEnemy(index=0,add=false){
    const angle=Math.PI*2*(index/5+this.wave*.13+Math.random()*.12);
    let x=500+Math.cos(angle)*(add?170:360),y=300+Math.sin(angle)*(add?100:215);
    const hp=(add?125:150+this.wave*18)*this.scale;
    this.enemies.push({id:Math.random(),x,y,hp,maxHp:hp,def:12+this.config.world*16,radius:16,inspired:add?6:0,attack:1+Math.random(),flash:0,speed:(add?35:32+Math.random()*10),kind:Math.random()>.55?'slime':'wisp',seed:Math.random()*10});
    this.particles(x,y,8,'#b5c890');
  }
  setupInputs(){
    const signal=this.abort.signal;
    window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE','Escape'].includes(e.code)){e.preventDefault();this.keys.add(e.code);if(e.code==='Space'&&!e.repeat)this.useSkill();if(e.code==='KeyE'&&!e.repeat)this.usePet();if(e.code==='Escape'&&!e.repeat)this.callbacks.pause?.();}},{signal});
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal});
    window.addEventListener('blur',()=>{this.keys.clear();this.joy={x:0,y:0};this.targetMove=null;},{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&!this.paused&&!this.ended)this.callbacks.pause?.();},{signal});
    this.canvas.addEventListener('pointerdown',e=>{if(this.paused||this.ended)return;const r=this.canvas.getBoundingClientRect();const p=this.screenToWorld(e.clientX-r.left,e.clientY-r.top);if(p.x>20&&p.x<980&&p.y>50&&p.y<565){this.targetMove=p;}},{signal});
  }
  screenToWorld(x,y){return {x:(x-this.offsetX)/this.zoom,y:(y-this.offsetY)/this.zoom};}
  resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.width=r.width;this.height=r.height;this.dpr=dpr;this.zoom=Math.min(r.width/1000,r.height/600);this.offsetX=(r.width-1000*this.zoom)/2;this.offsetY=(r.height-600*this.zoom)/2;}
  setJoystick(x,y){this.joy={x,y};this.targetMove=null;}
  roll(){
    const p=this.player;if(this.ended||this.paused||p.rollCd>0)return false;
    const cost=this.skillCost();if(p.mana<cost){this.float(p.x,p.y-55,'法力不足','#99c9d0',13);return false;}
    p.mana-=cost;this.dashSpeed=620;p.roll=.21;p.rollCd=5.5*(1-this.s.cdr/100);p.buff=3;this.targetMove=null;this.tone(330,.1,.035);
    this.float(p.x,p.y-60,'疾风 · 攻速 +45%','#d5e8ae',12);return true;
  }
  tone(freq,duration=.05,volume=.012){
    if(!this.state.settings.sound)return;
    try{if(!this.audio)this.audio=new(window.AudioContext||window.webkitAudioContext)();if(this.audio.state==='suspended')this.audio.resume();const o=this.audio.createOscillator(),g=this.audio.createGain();o.type='sine';o.frequency.setValueAtTime(freq,this.audio.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.5,this.audio.currentTime+duration);g.gain.setValueAtTime(volume,this.audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,this.audio.currentTime+duration);o.connect(g);g.connect(this.audio.destination);o.start();o.stop(this.audio.currentTime+duration);}catch{}
  }
  loop(now){if(this.destroyed)return;const dt=Math.min(.05,(now-this.last)/1000);this.last=now;if(!this.paused&&!this.ended){const total=dt;const steps=Math.ceil(total/.025);for(let i=0;i<steps&&!this.ended;i++)this.update(total/steps);}this.render();this.frame=requestAnimationFrame(t=>this.loop(t));}
  update(dt){
    this.time+=dt;const p=this.player;
    for(const enemy of this.enemies){enemy.inspired=Math.max(0,(enemy.inspired||0)-dt);if(enemy.boss&&enemy.hp>0&&enemy.hp<=enemy.maxHp*.3)enemy.enraged=true;}
    p.mana=Math.min(this.s.mana,p.mana+6*dt);p.rollCd=Math.max(0,p.rollCd-dt);p.buff=Math.max(0,p.buff-dt);p.flash=Math.max(0,p.flash-dt);p.attack-=dt;
    this.petCd=Math.max(0,this.petCd-dt);this.petDuration=Math.max(0,this.petDuration-dt);if(this.petDuration===0)this.shield=0;this.weak=Math.max(0,this.weak-dt);this.shake=Math.max(0,this.shake-dt*25);

    if(!this.config.boss&&this.enemies.length===0){this.nextWave-=dt;if(this.nextWave<=0){if(this.wave>=3){this.finish(true);return;}this.spawnWave();this.nextWave=1.4;}}
    if(this.config.boss)this.updateBoss(dt);
    let mx=this.joy.x,my=this.joy.y;
    if(this.keys.has('KeyA')||this.keys.has('ArrowLeft'))mx-=1;if(this.keys.has('KeyD')||this.keys.has('ArrowRight'))mx+=1;if(this.keys.has('KeyW')||this.keys.has('ArrowUp'))my-=1;if(this.keys.has('KeyS')||this.keys.has('ArrowDown'))my+=1;
    const keyboardMove=Math.abs(mx)+Math.abs(my)>.1;
    if(keyboardMove)this.targetMove=null;
    if(!keyboardMove&&this.targetMove){const d=Math.hypot(this.targetMove.x-p.x,this.targetMove.y-p.y);if(d>6){mx=(this.targetMove.x-p.x)/d;my=(this.targetMove.y-p.y)/d;}else this.targetMove=null;}
    const nearest=[...this.enemies].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    const range=this.attackRange();
    if(this.auto&&!keyboardMove&&!this.targetMove&&nearest){const d=Math.hypot(nearest.x-p.x,nearest.y-p.y);if(d>range*.8){mx=(nearest.x-p.x)/d;my=(nearest.y-p.y)/d;}}
    const length=Math.hypot(mx,my);if(length>.05&&p.roll<=0){p.dirX=mx/length;p.dirY=my/length;p.x+=mx/Math.max(1,length)*155*dt;p.y+=my/Math.max(1,length)*155*dt;}
    if(p.roll>0){p.x+=p.dirX*this.dashSpeed*Math.min(dt,p.roll);p.y+=p.dirY*this.dashSpeed*Math.min(dt,p.roll);p.roll-=dt;this.effects.push({kind:'ghost',x:p.x,y:p.y,life:.18,maxLife:.18});}
    p.x=Math.max(35,Math.min(965,p.x));p.y=Math.max(75,Math.min(555,p.y));
    if(nearest&&Math.hypot(nearest.x-p.x,nearest.y-p.y)<range+nearest.radius&&p.attack<=0&&p.roll<=0){
      this.basicAttack(nearest);
      p.attack=1/(this.s.speed*(p.buff>0?1.45:1)*(1+this.petBonus('speed')/100));
    }
    this.updateChannel(dt);
    this.updateProjectiles(dt);

    for(const e of this.enemies){e.flash=Math.max(0,e.flash-dt);if(e.boss||e.hp<=0)continue;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d>e.radius+12){e.x+=dx/d*e.speed*(e.inspired>0?1.15:1)*dt;e.y+=dy/d*e.speed*(e.inspired>0?1.15:1)*dt;}e.attack-=dt;if(d<38&&e.attack<=0){this.hitPlayer((21+this.config.world*8)*this.scale*enemyDamageMultiplier(e));e.attack=1.6;}}
    this.enemies=this.enemies.filter(e=>e.hp>0);
    for(const e of this.effects){e.life-=dt;if(e.vx!=null){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=65*dt;}}
    this.effects=this.effects.filter(e=>e.life>0);for(const n of this.numbers){n.life-=dt;n.y-=24*dt;}this.numbers=this.numbers.filter(n=>n.life>0);
    if(this.lastHazard){this.lastHazard.life-=dt;if(this.lastHazard.life<=0)this.lastHazard=null;}
    if(p.hp<=0)this.finish(false,'倒下了');else if(this.time>=150)this.finish(false,'挑战超时');
    this.hudAt-=dt;if(this.hudAt<=0){this.callbacks.hud?.(this);this.hudAt=.08;}
  }
  updateBoss(dt){
    if(!this.boss||this.boss.hp<=0){this.finish(true);return;}
    this.nextHazard-=dt;this.addsAt-=dt;
    if(this.tower&&!this.hazard&&this.weak<=0){const b=this.boss,p=this.player,stalker=this.tower.boss.id==='stalker';const tx=stalker?p.x:500+Math.sin(this.time*.19)*145,ty=stalker?p.y:240+Math.cos(this.time*.22)*55,d=Math.hypot(tx-b.x,ty-b.y);if(d>(stalker?110:12)){const speed=stalker?29:17;b.x+=(tx-b.x)/d*speed*dt;b.y+=(ty-b.y)/d*speed*dt;b.x=Math.max(185,Math.min(815,b.x));b.y=Math.max(165,Math.min(430,b.y));}}
    if(this.addsAt<=0){for(let i=0;i<(this.tower?.boss.id==='warden'?4:3);i++)this.spawnEnemy(i,true);this.addsAt=this.tower?.boss.id==='warden'?11:16;this.float(this.boss.x,this.boss.y-145,'召唤 · 林间幼灵','#e7d8a5',14);}
    if(!this.hazard&&this.nextHazard<=0){
      const types=this.tower?this.tower.boss.patterns:['left','inner','right','outer'];const type=types[this.pattern++%types.length];const duration=Math.max(1.5,2.6-this.config.world*.17);
      const b=this.boss,p=this.player;this.hazard={type,x:b.x,y:b.y,radius:type==='inner'?150:190,time:duration,duration};
      if(type==='charge'){const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||1;this.hazard.tx=Math.max(55,Math.min(945,b.x+dx/d*380));this.hazard.ty=Math.max(95,Math.min(535,b.y+dy/d*380));this.hazard.width=82;}
      if(type==='sigils')this.hazard.circles=[{x:p.x,y:p.y,radius:77},{x:Math.max(85,Math.min(915,p.x+120)),y:Math.max(120,Math.min(520,p.y-65)),radius:67},{x:Math.max(85,Math.min(915,p.x-130)),y:Math.max(120,Math.min(520,p.y+50)),radius:67}];
      if(type==='cross')this.hazard.width=95;this.tone(220,.25,.035);
    }
    if(this.hazard){this.hazard.time-=dt;if(this.hazard.time<=0){const h=this.hazard;if(hazardContains(h,this.player.x,this.player.y)){this.hitPlayer((330+this.config.world*90)*Math.sqrt(this.scale)*enemyDamageMultiplier(this.boss));this.float(this.player.x,this.player.y-65,'机制命中','#ffbf9c',13);}else{this.float(this.player.x,this.player.y-55,'闪避成功','#d5eab2',13);}
      this.lastHazard={...h,life:.55};if(h.type==='charge'){this.effects.push({kind:'dashline',x:this.boss.x,y:this.boss.y,tx:h.tx,ty:h.ty,life:.4,maxLife:.4});this.boss.x=h.tx;this.boss.y=h.ty;}this.hazard=null;this.nextHazard=4.3;this.weak=3;this.particles(this.boss.x,this.boss.y,18,'#c8d799');this.shake=5;
    }}
    this.boss.attack-=dt;if(this.boss.attack<=0){this.effects.push({kind:'enemybolt',x:this.boss.x,y:this.boss.y,life:.6,maxLife:.6});this.hitPlayer((45+this.config.world*12)*Math.sqrt(this.scale)*enemyDamageMultiplier(this.boss));this.boss.attack=4.5;}
  }
  hitEnemy(enemy,damage,crit){if(enemy.hp<=0)return;enemy.hp-=damage;enemy.flash=.12;this.damage+=damage;this.float(enemy.x+(Math.random()-.5)*15,enemy.y-enemy.radius-17,`${crit?'✦ ':''}${Math.round(damage)}`,crit?'#ffe9a3':'#f2efd1',crit?20:15);this.particles(enemy.x,enemy.y-12,crit?7:4,crit?'#f1d67d':'#d2e3b0');if(enemy.hp<=0){this.kills++;if(this.kit==='ranger')this.stacks=Math.min(10,this.stacks+1);if(this.kit==='mage'){this.player.mana=Math.min(this.s.mana,this.player.mana+12);this.float(this.player.x,this.player.y-58,'+12 MP','#c9b8f2',12);}this.particles(enemy.x,enemy.y,12,'#b7cf82');this.effects.push({kind:'loot',x:enemy.x,y:enemy.y,life:3,maxLife:3});if(enemy.boss)this.finish(true);}}
  hitPlayer(damage){if(this.ended)return;let actual=damage*armorMultiplier(this.s.def,this.level)*(1-this.weapon.reduction);const absorbed=Math.min(this.shield,actual);this.shield-=absorbed;actual-=absorbed;this.player.hp=Math.max(0,this.player.hp-actual);this.player.flash=.2;this.shake=3;this.float(this.player.x,this.player.y-43,`−${Math.round(actual)}`,'#efb197',16);this.tone(115,.08,.02);}
  float(x,y,text,color,size=14){this.numbers.push({x,y,text,color,size,life:1,maxLife:1});}
  particles(x,y,n,color){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=30+Math.random()*60;this.effects.push({kind:'particle',x,y,life:.3+Math.random()*.4,maxLife:.7,vx:Math.cos(a)*s,vy:Math.sin(a)*s,color});}}
  finish(won,reason=''){if(this.ended)return;this.ended=true;this.callbacks.hud?.(this);this.callbacks.finish?.({won,reason,time:this.time,kills:this.kills,damage:this.damage,bossRemaining:this.boss?Math.max(0,this.boss.hp/this.boss.maxHp):null});}
  destroy(){this.destroyed=true;cancelAnimationFrame(this.frame);this.abort.abort();this.resizeObserver.disconnect();if(this.audio)this.audio.close().catch(()=>{});}
  makeTerrain(){
    const c=document.createElement('canvas');c.width=1000;c.height=600;const g=c.getContext('2d');
    let seed=4264;const r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const gradient=g.createRadialGradient(500,270,30,500,300,590);gradient.addColorStop(0,'#607755');gradient.addColorStop(.6,'#435f45');gradient.addColorStop(1,'#233f32');g.fillStyle=gradient;g.fillRect(0,0,1000,600);
    for(let i=0;i<370;i++){const x=r()*1000,y=r()*600;g.fillStyle=['#79916318','#a3ac7520','#1f4b3720'][i%3];g.beginPath();g.ellipse(x,y,12+r()*36,5+r()*10,r()*3,0,Math.PI*2);g.fill();}
    g.strokeStyle='#a4a67c20';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.ellipse(500,290,105+i*52,80+i*35,0,0,Math.PI*2);g.stroke();}
    for(let y=135;y<500;y+=52){for(let x=245;x<790;x+=66){if(r()>.65)continue;g.save();g.translate(x+r()*7,y+r()*5);g.rotate((r()-.5)*.08);g.fillStyle='#9a9f7430';g.strokeStyle='#bbc09a16';g.lineWidth=1;g.beginPath();g.roundRect(0,0,57,42,3);g.fill();g.stroke();g.beginPath();g.moveTo(3,7);g.lineTo(17,5);g.lineTo(22,13);g.strokeStyle='#344f393d';g.stroke();g.restore();}}
    for(let i=0;i<140;i++){const x=r()*1000,y=r()*600;g.strokeStyle=['#819965','#496b4b','#96a577'][i%3];g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y-7);g.moveTo(x,y);g.lineTo(x+2,y-10);g.stroke();}
    const tree=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#172f2e44';g.beginPath();g.ellipse(15,40,70,30,-.2,0,7);g.fill();g.fillStyle='#3a4835';g.beginPath();g.moveTo(-9,20);g.lineTo(-5,-40);g.lineTo(8,-45);g.lineTo(12,20);g.lineTo(25,40);g.lineTo(3,32);g.lineTo(-16,40);g.closePath();g.fill();for(let j=0;j<7;j++){g.fillStyle=['#234d3b','#315a40','#3e6747'][j%3];g.beginPath();g.ellipse(Math.cos(j*2.4)*28,-55+Math.sin(j*2.4)*15,39,24,-.2,0,7);g.fill();}g.restore();};
    [[26,105,1.6],[168,30,1.5],[360,-15,1.2],[760,-5,1.7],[960,120,1.6],[45,305,1.3],[970,380,1.5],[-10,550,2],[181,610,1.5],[798,620,1.5],[1000,590,2]].forEach(a=>tree(...a));
    const stone=(x,y,w,h)=>{g.fillStyle='#223d2f44';g.beginPath();g.ellipse(x+w/2,y+h,w*.75,h*.3,0,0,7);g.fill();g.fillStyle='#737d5c';g.beginPath();g.moveTo(x,y+h);g.lineTo(x-3,y+9);g.lineTo(x+12,y);g.lineTo(x+w-10,y-3);g.lineTo(x+w,y+10);g.lineTo(x+w-3,y+h);g.closePath();g.fill();g.fillStyle='#919a70';g.fillRect(x+3,y+7,w-8,5);g.fillStyle='#57714d';g.beginPath();g.ellipse(x+7,y+5,14,5,-.2,0,7);g.fill();};
    [[180,120,35,70],[795,120,33,73],[145,465,40,24],[837,472,47,28],[399,85,32,46],[572,85,33,44]].forEach(a=>stone(...a));
    g.strokeStyle='#a5aa7e50';g.lineWidth=3;g.beginPath();g.ellipse(500,215,70,45,0,0,7);g.stroke();g.lineWidth=1;g.beginPath();g.ellipse(500,215,79,50,0,0,7);g.stroke();
    for(let i=0;i<22;i++){const x=120+r()*760,y=90+r()*440;g.fillStyle='#d1d3aa99';g.beginPath();g.arc(x,y,1.5,0,7);g.fill();}
    return c;
  }
  render(){
    const g=this.ctx;g.setTransform(this.dpr,0,0,this.dpr,0,0);g.fillStyle='#233e31';g.fillRect(0,0,this.width,this.height);
    g.save();g.translate(this.offsetX+(Math.random()-.5)*this.shake,this.offsetY+(Math.random()-.5)*this.shake);g.scale(this.zoom,this.zoom);g.drawImage(this.terrain,0,0);
    const p=this.player,range=this.attackRange();
    g.strokeStyle='#d2dfb023';g.lineWidth=1;g.setLineDash([4,7]);g.beginPath();g.arc(p.x,p.y,range,0,7);g.stroke();g.setLineDash([]);
    this.drawSkillEffects();
    if(this.hazard)this.drawHazard(this.hazard,false);if(this.lastHazard)this.drawHazard(this.lastHazard,true);
    for(const e of this.effects){if(e.kind==='ghost'){g.globalAlpha=e.life/e.maxLife*.3;this.drawHero(e.x,e.y,false);g.globalAlpha=1;}if(e.kind==='loot'){g.globalAlpha=Math.min(1,e.life);g.fillStyle='#d7be71';g.save();g.translate(e.x,e.y);g.rotate(Math.PI/4);g.fillRect(-3,-3,6,6);g.restore();g.globalAlpha=1;}}
    const actors=[...this.enemies,{...p,player:true}].sort((a,b)=>a.y-b.y);
    for(const e of actors){if(e.player)this.drawHero(e.x,e.y,p.flash>0);else if(e.boss)this.drawBoss(e);else this.drawEnemy(e);}
    this.drawPet(p.x-40+Math.sin(this.time*2)*4,p.y+16+Math.sin(this.time*3)*3);
    for(const a of this.projectiles){g.save();g.translate(a.x,a.y);g.rotate(a.angle||0);
      if(a.kind==='orb'){g.fillStyle='#a9dde2';g.shadowColor='#a9dbff';g.shadowBlur=13;g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.fill();g.strokeStyle='#e4f7ff';g.lineWidth=1;g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.stroke();}
      else if(a.kind==='bullet'){g.strokeStyle=a.crit?'#ffe89e':'#e8cfa2';g.lineWidth=3;g.beginPath();g.moveTo(-11,0);g.lineTo(5,0);g.stroke();}
      else{g.strokeStyle=a.crit?'#ffe5a4':'#dfebbc';g.lineWidth=a.crit?3:2;g.beginPath();g.moveTo(-24,0);g.lineTo(8,0);g.moveTo(3,-4);g.lineTo(9,0);g.lineTo(3,4);g.stroke();}g.restore();}

    for(const e of this.effects){if(e.kind==='particle'){g.globalAlpha=e.life/e.maxLife;g.fillStyle=e.color;g.beginPath();g.arc(e.x,e.y,2.3,0,7);g.fill();g.globalAlpha=1;}if(e.kind==='enemybolt'){g.globalAlpha=e.life/e.maxLife;g.strokeStyle='#d7b98d';g.lineWidth=3;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(p.x,p.y-10);g.stroke();g.globalAlpha=1;}}
    for(let i=0;i<22;i++){const x=(i*137.51+Math.sin(this.time*.2+i)*25)%1000,y=(i*77.3-this.time*4+6000)%600;g.fillStyle=`rgba(224,231,157,${.15+Math.sin(this.time*2+i)*.13})`;g.beginPath();g.arc(x,y,1.7,0,7);g.fill();}
    for(const n of this.numbers){g.globalAlpha=Math.min(1,n.life*3);g.font=`${n.size>=20?'bold ':''}${n.size}px Georgia, "Microsoft YaHei", sans-serif`;g.textAlign='center';g.strokeStyle='#20382ad9';g.lineWidth=3;g.strokeText(n.text,n.x,n.y);g.fillStyle=n.color;g.fillText(n.text,n.x,n.y);g.globalAlpha=1;}
    if(this.targetMove){g.strokeStyle='#e3edbb80';g.lineWidth=1.5;g.beginPath();g.arc(this.targetMove.x,this.targetMove.y,8,0,7);g.stroke();}
    const vignette=g.createRadialGradient(500,290,200,500,300,610);vignette.addColorStop(0,'#0e2d2300');vignette.addColorStop(1,'#0e2d2366');g.fillStyle=vignette;g.fillRect(0,0,1000,600);g.restore();
  }
  drawHazard(h,hit){
    if(['charge','sigils','cross'].includes(h.type)){this.drawTowerHazard(h,hit);return;}
    const g=this.ctx,progress=hit?1:1-h.time/h.duration;g.save();g.fillStyle=hit?`rgba(237,150,76,${h.life*.7})`:`rgba(235,131,44,${.22+progress*.18})`;g.strokeStyle=hit?'#ffe0a5':`rgba(246,188,91,${.55+progress*.4})`;g.lineWidth=2;
    g.beginPath();if(h.type==='left')g.rect(0,0,h.x,600);else if(h.type==='right')g.rect(h.x,0,1000-h.x,600);else if(h.type==='inner')g.arc(h.x,h.y,h.radius,0,7);else{g.rect(0,0,1000,600);g.moveTo(h.x+h.radius,h.y);g.arc(h.x,h.y,h.radius,0,Math.PI*2,true);}g.fill('evenodd');g.stroke();g.clip('evenodd');
    g.strokeStyle=hit?'#efbc6940':'#f7c57726';g.lineWidth=1;for(let x=-600;x<1200;x+=25){g.beginPath();g.moveTo(x+progress*20,0);g.lineTo(x+600+progress*20,600);g.stroke();}
    g.restore();if(!hit){g.save();g.strokeStyle='#f2c778';g.lineWidth=3;g.setLineDash([8,5]);if(h.type==='left'||h.type==='right'){g.beginPath();g.moveTo(h.x,0);g.lineTo(h.x,600);g.stroke();}else{g.beginPath();g.arc(h.x,h.y,h.radius,0,7);g.stroke();}g.restore();}
  }
  drawHero(x,y,flash){
    if(this.kit!=='ranger'){this.drawAlternateHero(x,y,flash);return;}
    const g=this.ctx,p=this.player,bob=p.roll>0?Math.sin(this.time*35)*4:Math.sin(this.time*4)*1.2;
    g.save();g.translate(x,y+bob);g.fillStyle='#102b2a50';g.beginPath();g.ellipse(0,4,19,8,0,0,7);g.fill();
    if(p.buff>0){g.strokeStyle='#dfdba080';g.lineWidth=1.3;g.beginPath();g.ellipse(0,4,24,10,this.time*.4,0,7);g.stroke();}
    g.fillStyle=flash?'#f4d3b4':'#305f48';g.beginPath();g.moveTo(-12,-30);g.quadraticCurveTo(-19,-6,-19,0);g.lineTo(4,-3);g.lineTo(18,3);g.lineTo(15,-29);g.closePath();g.fill();
    g.strokeStyle='#b4c895';g.lineWidth=1;g.beginPath();g.moveTo(-13,-24);g.lineTo(-17,-3);g.lineTo(0,-6);g.stroke();
    g.fillStyle='#324435';g.fillRect(-9,-5,7,14);g.fillRect(3,-5,7,14);g.fillStyle='#755e3b';g.fillRect(-11,6,10,5);g.fillRect(2,6,11,5);
    g.fillStyle=flash?'#ffe8c7':'#c9ceb0';g.beginPath();g.moveTo(-10,-28);g.lineTo(10,-28);g.lineTo(12,-4);g.lineTo(-12,-4);g.closePath();g.fill();g.fillStyle='#766347';g.fillRect(-11,-10,23,4);g.fillStyle='#d7bf7c';g.fillRect(-2,-11,5,6);
    g.fillStyle='#dec49f';g.beginPath();g.ellipse(0,-36,12,13,0,0,7);g.fill();g.fillStyle='#c5d4bd';g.beginPath();g.moveTo(-13,-33);g.quadraticCurveTo(-18,-55,2,-53);g.quadraticCurveTo(18,-51,13,-33);g.lineTo(9,-44);g.lineTo(-2,-35);g.lineTo(1,-45);g.lineTo(-10,-32);g.closePath();g.fill();g.fillStyle='#3f5844';g.fillRect(-7,-37,2,3);g.fillRect(5,-37,2,3);
    g.fillStyle='#a7bc8c';g.fillRect(-15,-25,6,15);g.fillRect(10,-25,6,14);this.drawHeldWeapon();g.restore();
  }
  drawPet(x,y){if(this.pet.id!=='sprout'){this.drawAlternatePet(x,y);return;}const g=this.ctx;g.save();g.translate(x,y);g.fillStyle='#163b2d30';g.beginPath();g.ellipse(0,4,13,5,0,0,7);g.fill();if(this.petDuration>0){g.strokeStyle='#e9cc6a99';g.lineWidth=2;g.beginPath();g.arc(0,-8,19,0,7);g.stroke();}g.fillStyle='#a4bd83';g.beginPath();g.ellipse(-7,-19,4,13,-.3,0,7);g.ellipse(8,-19,4,13,.3,0,7);g.fill();g.fillStyle='#e2dfb9';g.beginPath();g.ellipse(0,-7,13,14,0,0,7);g.fill();g.fillStyle='#537c4f';g.beginPath();g.ellipse(2,-23,4,9,.6,0,7);g.fill();g.fillStyle='#38503a';g.beginPath();g.arc(-5,-8,1.6,0,7);g.arc(5,-8,1.6,0,7);g.fill();g.restore();}
  drawEnemy(e){const g=this.ctx;g.save();g.translate(e.x,e.y);g.fillStyle='#102f263c';g.beginPath();g.ellipse(0,6,20,7,0,0,7);g.fill();const b=Math.sin(this.time*5+e.seed)*2;
    if(e.kind==='slime'){g.fillStyle=e.flash?'#f0deb7':'#8eaf6f';g.beginPath();g.moveTo(-19,3);g.bezierCurveTo(-24,-28+b,20,-37-b,20,3);g.quadraticCurveTo(1,13,-19,3);g.fill();g.fillStyle='#acc58b';g.beginPath();g.ellipse(-5,-16+b,7,5,-.3,0,7);g.fill();g.fillStyle='#3d6540';g.fillRect(-9,-9,3,4);g.fillRect(6,-9,3,4);g.strokeStyle='#c3d49b';g.lineWidth=2;g.beginPath();g.moveTo(0,-25);g.lineTo(0,-34);g.lineTo(7,-39);g.stroke();}
    else{g.fillStyle=e.flash?'#f2ddad':'#b5ad76';g.beginPath();g.moveTo(-17,3);g.lineTo(-15,-18+b);g.lineTo(-7,-29+b);g.lineTo(1,-22+b);g.lineTo(10,-28+b);g.lineTo(18,-11+b);g.lineTo(15,5);g.closePath();g.fill();g.fillStyle='#6b8051';g.beginPath();g.moveTo(-15,-15+b);g.lineTo(-8,-34+b);g.lineTo(0,-24+b);g.lineTo(11,-33+b);g.lineTo(16,-15+b);g.closePath();g.fill();g.fillStyle='#374c32';g.fillRect(-8,-12+b,4,4);g.fillRect(6,-12+b,4,4);}
    g.restore();}
  drawBoss(e){const g=this.ctx;g.save();g.translate(e.x,e.y);g.fillStyle='#132e255c';g.beginPath();g.ellipse(0,12,65,24,0,0,7);g.fill();const bob=Math.sin(this.time*2)*2;
    if(this.weak>0){g.strokeStyle='#c7e3a580';g.lineWidth=2;g.beginPath();g.ellipse(0,12,75,32,0,0,7);g.stroke();}
    g.fillStyle='#586b50';g.beginPath();g.moveTo(-40,-14);g.lineTo(-43,17);g.lineTo(-18,23);g.lineTo(-10,-9);g.lineTo(8,-8);g.lineTo(18,22);g.lineTo(45,17);g.lineTo(39,-14);g.closePath();g.fill();
    g.fillStyle=e.flash?'#ddd7a9':'#839071';g.beginPath();g.moveTo(-40,-49+bob);g.lineTo(-24,-67+bob);g.lineTo(26,-67+bob);g.lineTo(44,-41+bob);g.lineTo(32,1);g.lineTo(-29,1);g.closePath();g.fill();
    g.fillStyle='#657951';g.beginPath();g.moveTo(-38,-43);g.lineTo(-60,-39);g.lineTo(-69,-5);g.lineTo(-49,4);g.lineTo(-33,-18);g.moveTo(38,-44);g.lineTo(61,-38);g.lineTo(70,-4);g.lineTo(48,3);g.lineTo(32,-19);g.fill();
    g.strokeStyle='#b9c68c';g.lineWidth=2;g.beginPath();g.moveTo(-16,-44);g.lineTo(0,-32);g.lineTo(16,-44);g.moveTo(0,-32);g.lineTo(0,-12);g.stroke();g.fillStyle=this.hazard?'#f1c17c':'#c5db95';g.beginPath();g.moveTo(0,-43);g.lineTo(8,-32);g.lineTo(0,-20);g.lineTo(-8,-32);g.closePath();g.fill();
    g.fillStyle='#4f6848';g.beginPath();g.moveTo(-24,-69+bob);g.lineTo(-19,-93+bob);g.lineTo(20,-94+bob);g.lineTo(26,-66+bob);g.lineTo(13,-54+bob);g.lineTo(-13,-54+bob);g.closePath();g.fill();g.fillStyle=this.tower?.boss.color||'#d9d693';g.fillRect(-15,-76+bob,9,4);g.fillRect(7,-76+bob,9,4);
    g.strokeStyle='#73925d';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-15,-91+bob);g.lineTo(-34,-110+bob);g.lineTo(-34,-132+bob);g.moveTo(-34,-111+bob);g.lineTo(-50,-118+bob);g.moveTo(15,-91+bob);g.lineTo(35,-109+bob);g.lineTo(39,-131+bob);g.moveTo(35,-110+bob);g.lineTo(51,-116+bob);g.stroke();
    if(this.tower){g.strokeStyle=this.tower.boss.color;g.lineWidth=3;g.beginPath();g.arc(0,-84,38,Math.PI*1.1,Math.PI*1.9);g.stroke();g.fillStyle=this.tower.boss.color;g.font='bold 13px Georgia';g.textAlign='center';g.fillText(String(this.tower.floor).padStart(2,'0'),0,-29);}
    for(const [x,y]of[[-43,-110],[42,-121],[-52,-33],[36,-58]]){g.fillStyle='#91ad6a';g.beginPath();g.ellipse(x,y+bob,12,5,-.5,0,7);g.fill();}g.restore();
  }
  petBonus(type){return this.petDuration>0&&this.pet.effect===type?this.pet.value:0;}
  skillCost(){return this.hero.cost*(1-Math.min(50,this.s.efficiency+this.petBonus('efficiency'))/100);}
  attackRange(){return this.weapon.range*(1+this.s.range/100+(this.kit==='ranger'?this.stacks*.02:0));}
  damageFor(enemy,multiplier){const crit=Math.random()<Math.min(1,(this.s.crit+this.petBonus('crit'))/100),stacks=this.kit==='ranger'?this.stacks*.025:0,pen=Math.min(60,this.s.pen+this.petBonus('pen'));return {crit,damage:this.s.atk*multiplier*(1+stacks)*(crit?1.5:1)*armorMultiplier(enemy.def,this.state.level,pen)*(enemy.boss&&this.weak>0?1.35:1)};}
  skillHit(enemy, coefficient){
    return this.damageFor(enemy, coefficient * (1 + this.s.skillDamage / 100));
  }
  useSkill(){
    const p=this.player;if(this.ended||this.paused)return false;
    if(this.kit==='mage'){
      if(this.channel){this.channel=false;this.float(p.x,p.y-62,'电场关闭','#c0b6db',12);return true;}
      if(p.mana<this.skillCost()*.6){this.float(p.x,p.y-55,'法力不足','#d2bdf1',12);return false;}
      this.channel=true;this.pulse=.6;this.float(p.x,p.y-62,'环流电场 · 开启','#d2bdf1',12);return true;
    }
    if(this.kit==='ranger')return this.roll();
    if(p.rollCd>0)return false;const cost=this.skillCost();if(p.mana<cost){this.float(p.x,p.y-55,'法力不足','#d4bca2',12);return false;}
    p.mana-=cost;p.rollCd=this.hero.cooldown*(1-this.s.cdr/100);this.dashSpeed=740;this.targetMove=null;
    const manual=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>this.keys.has(k))||Math.hypot(this.joy.x,this.joy.y)>.1;
    if(!manual){const nearest=this.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(nearest){const d=Math.hypot(nearest.x-p.x,nearest.y-p.y)||1;p.dirX=(nearest.x-p.x)/d;p.dirY=(nearest.y-p.y)/d;}}
    const start={x:p.x,y:p.y},end={x:Math.max(35,Math.min(965,p.x+p.dirX*170)),y:Math.max(75,Math.min(555,p.y+p.dirY*170))};
    p.roll=Math.hypot(end.x-start.x,end.y-start.y)/this.dashSpeed;let healing=0,consumed=0,hits=0;
    for(const e of this.enemies){if(e.hp<=0)continue;const dx=end.x-start.x,dy=end.y-start.y,t=((e.x-start.x)*dx+(e.y-start.y)*dy)/(dx*dx+dy*dy||1);if(t<0||t>1.15)continue;const px=start.x+Math.min(1,t)*dx,py=start.y+Math.min(1,t)*dy;if(Math.hypot(e.x-px,e.y-py)>34+e.radius)continue;const marks=e.marks||0;e.marks=0;consumed+=marks;hits++;healing+=this.s.hp*(.03+marks*.015);const hit=this.skillHit(e,1.8+marks*.35);this.hitEnemy(e,hit.damage,hit.crit);}
    const restored=Math.min(healing,this.s.hp-p.hp);p.hp+=restored;if(restored>0)this.float(p.x,p.y-75,`+${Math.round(restored)} HP`,'#dce3af',16);
    this.effects.push({kind:'dashline',x:start.x,y:start.y,tx:end.x,ty:end.y,life:.4,maxLife:.4});this.float(p.x,p.y-52,`破印 · ${hits} 命中 / ${consumed} 层`,'#f1cfa4',12);this.tone(190,.15,.025);return true;
  }
  updateChannel(dt){
    if(!this.channel||this.kit!=='mage')return;const cost=this.skillCost()*dt;
    if(this.player.mana<cost){this.player.mana=0;this.channel=false;this.float(this.player.x,this.player.y-65,'法力耗尽 · 电场关闭','#d5c0ed',12);return;}
    this.player.mana-=cost;this.pulse-=dt;if(this.pulse>0)return;this.pulse=.6;
    const radius=145*(1+this.s.range/100);this.effects.push({kind:'pulse',x:this.player.x,y:this.player.y,life:.35,maxLife:.35,radius});
    for(const e of this.enemies){if(e.hp<=0||Math.hypot(e.x-this.player.x,e.y-this.player.y)>radius+e.radius)continue;const hit=this.skillHit(e,.65);this.effects.push({kind:'lightning',x:this.player.x,y:this.player.y-20,tx:e.x,ty:e.y-15,life:.22,maxLife:.22});this.hitEnemy(e,hit.damage,hit.crit);}this.tone(660,.05,.007);
  }
  usePet(){
    if(this.paused||this.ended||this.petCd>0)return false;const p=this.pet,player=this.player;this.petCd=p.cooldown;this.petDuration=p.duration;
    if(p.effect==='shield')this.shield=this.s.hp*p.value/100;
    if(p.effect==='heal'){const heal=Math.min(this.s.hp-player.hp,this.s.hp*p.value/100);player.hp+=heal;this.float(player.x,player.y-65,`+${Math.round(heal)} HP`,'#e0bfdc',18);}
    if(p.effect==='efficiency')player.mana=Math.min(this.s.mana,player.mana+35);
    this.float(player.x-30,player.y-80,`${p.name} · ${p.active}`,p.color,13);this.particles(player.x,player.y,18,p.color);this.effects.push({kind:'petburst',x:player.x,y:player.y,life:.7,maxLife:.7,color:p.color});this.tone(520,.18,.02);return true;
  }
  enemyStatuses(enemy){return enemyStatuses(enemy,this.weak);}
  statuses(){
    const list=[{id:'pet-passive',...petStatusVisual(this.pet),name:this.pet.passive,description:`${this.pet.passive} +${this.pet.passiveValue}%`}];
    if(this.weapon.reduction>0)list.push({id:'weapon-guard',...STATUS_VISUALS.guard});
    if(this.kit==='ranger'&&this.stacks>0)list.push({id:'pursuit',...STATUS_VISUALS.pursuit,count:this.stacks});
    if(this.player.buff>0)list.push({id:'haste',...STATUS_VISUALS.haste,time:this.player.buff,duration:3});
    if(this.channel)list.push({id:'electric',...STATUS_VISUALS.electric});
    if(this.petDuration>0&&(this.pet.effect!=='shield'||this.shield>0))list.push({id:'pet-active',...petStatusVisual(this.pet,true),name:this.pet.active,time:this.petDuration,duration:this.pet.duration});
    return list;
  }
  drawSkillEffects(){
    const g=this.ctx,p=this.player;
    if(this.channel){g.fillStyle='#b29bdf18';g.strokeStyle='#d9b8ff88';g.lineWidth=1.6;g.beginPath();g.arc(p.x,p.y,145*(1+this.s.range/100),0,7);g.fill();g.stroke();}
    if(this.shield>0){g.strokeStyle='#cfdeb6aa';g.lineWidth=3;g.beginPath();g.ellipse(p.x,p.y-18,30,40,0,0,7);g.stroke();}
    for(const e of this.effects){g.save();g.globalAlpha=e.life/e.maxLife;
      if(e.kind==='beam'){g.strokeStyle='#bda4f1';g.lineWidth=9;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.tx,e.ty);g.stroke();g.strokeStyle='#f4eaff';g.lineWidth=3;g.stroke();}
      else if(e.kind==='blast'){g.fillStyle='#9bd8de28';g.strokeStyle='#bcecf1';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,e.radius*(1-.25*e.life/e.maxLife),0,Math.PI*2);g.fill();g.stroke();}
      else if(e.kind==='lightning'){g.strokeStyle='#d7c1ff';g.lineWidth=2.4;g.beginPath();g.moveTo(e.x,e.y);for(let i=1;i<6;i++){const t=i/6;g.lineTo(e.x+(e.tx-e.x)*t+(i%2?8:-8),e.y+(e.ty-e.y)*t);}g.lineTo(e.tx,e.ty);g.stroke();}
      else if(e.kind==='slash'||e.kind==='dashline'){g.strokeStyle='#efd1a2';g.lineWidth=e.kind==='dashline'?8:5;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.tx,e.ty);g.stroke();}
      else if(e.kind==='pulse'||e.kind==='petburst'){g.strokeStyle=e.color||'#ceb2ef';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,(e.radius||65)*(1-e.life/e.maxLife*.6),0,7);g.stroke();}g.restore();}
  }
  drawAlternateHero(x,y,flash){
    const g=this.ctx,mage=this.kit==='mage';g.save();g.translate(x,y);g.fillStyle='#102b2a50';g.beginPath();g.ellipse(0,5,21,8,0,0,7);g.fill();
    g.fillStyle=flash?'#efd6b4':mage?'#77708f':'#807960';g.beginPath();g.moveTo(-14,-31);g.lineTo(12,-31);g.lineTo(19,3);g.lineTo(-19,3);g.closePath();g.fill();g.fillStyle=mage?'#c0b5d4':'#c6b697';g.fillRect(-10,-30,20,26);g.fillStyle=mage?'#615b78':'#64695a';g.fillRect(-9,-4,7,14);g.fillRect(3,-4,7,14);g.fillStyle='#d7bc9e';g.beginPath();g.ellipse(0,-39,11,13,0,0,7);g.fill();g.fillStyle=mage?'#b7aed1':'#8a8c82';g.beginPath();g.arc(0,-43,12,Math.PI,Math.PI*2);g.lineTo(11,-38);g.lineTo(3,-46);g.lineTo(-10,-36);g.fill();g.fillStyle='#414751';g.fillRect(-6,-40,2,3);g.fillRect(5,-40,2,3);
    if(mage){g.fillStyle='#74668d';g.beginPath();g.moveTo(-14,-48);g.lineTo(-2,-72);g.lineTo(14,-48);g.closePath();g.fill();g.fillStyle='#b1a4d0';g.fillRect(-17,-49,35,4);}
    else{g.fillStyle='#a49c83';g.fillRect(-19,-29,11,11);g.fillRect(9,-29,11,11);}
    this.drawHeldWeapon();
    g.restore();
  }
  drawAlternatePet(x,y){
    const g=this.ctx,p=this.pet;g.save();g.translate(x,y);g.fillStyle='#163b2d30';g.beginPath();g.ellipse(0,5,17,6,0,0,7);g.fill();if(this.petDuration>0){g.strokeStyle=p.color;g.beginPath();g.arc(0,-9,21,0,7);g.stroke();}
    if(p.id==='moth'){g.fillStyle=p.accent;g.beginPath();g.ellipse(-13,-12,10,16,-.5,0,7);g.ellipse(13,-12,10,16,.5,0,7);g.fill();}
    g.fillStyle=p.color;g.beginPath();g.ellipse(0,-7,p.id==='turtle'?19:13,p.id==='turtle'?12:16,0,0,7);g.fill();g.fillStyle=p.accent;
    if(p.id==='fox'||p.id==='owl'){g.beginPath();g.moveTo(-12,-17);g.lineTo(-14,-35);g.lineTo(-2,-20);g.moveTo(12,-17);g.lineTo(14,-35);g.lineTo(2,-20);g.fill();}
    if(p.id==='raven'||p.id==='owl'){g.beginPath();g.ellipse(-15,-5,6,13,-.5,0,7);g.ellipse(15,-5,6,13,.5,0,7);g.fill();}
    if(p.id==='turtle'){g.beginPath();g.ellipse(0,-13,15,9,0,0,7);g.fill();g.fillStyle='#dce0b5';g.beginPath();g.arc(0,0,8,0,7);g.fill();}
    g.fillStyle='#354b40';g.beginPath();g.arc(-5,-9,1.7,0,7);g.arc(5,-9,1.7,0,7);g.fill();g.restore();
  }

  drawTowerHazard(h,hit){
    const g=this.ctx,progress=hit?1:1-h.time/h.duration;g.save();g.fillStyle=`rgba(239,139,62,${hit?h.life*.8:.2+progress*.16})`;g.strokeStyle='#edbd75';g.lineWidth=2;
    if(h.type==='sigils'){for(const c of h.circles){g.beginPath();g.arc(c.x,c.y,c.radius,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.arc(c.x,c.y,c.radius*(.3+.7*progress),0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(c.x-12,c.y);g.lineTo(c.x+12,c.y);g.moveTo(c.x,c.y-12);g.lineTo(c.x,c.y+12);g.stroke();}}
    else if(h.type==='cross'){g.fillRect(h.x-h.width/2,0,h.width,600);g.fillRect(0,h.y-h.width/2,1000,h.width);g.strokeRect(h.x-h.width/2,-10,h.width,620);g.strokeRect(-10,h.y-h.width/2,1020,h.width);}
    else{const dx=h.tx-h.x,dy=h.ty-h.y,len=Math.hypot(dx,dy);g.translate(h.x,h.y);g.rotate(Math.atan2(dy,dx));g.beginPath();g.roundRect(-h.width/2,-h.width/2,len+h.width,h.width,h.width/2);g.fill();g.stroke();g.setLineDash([12,9]);g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(len-20,-13);g.lineTo(len,0);g.lineTo(len-20,13);g.stroke();}g.restore();
  }

  basicAttack(target){
    if(!target||target.hp<=0||this.ended)return;
    const p=this.player,w=this.weapon;this.shotIndex++;
    if(w.pattern==='beam'){
      const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)||1,range=this.attackRange(),tx=p.x+dx/d*range,ty=p.y+dy/d*range;
      this.effects.push({kind:'beam',x:p.x,y:p.y-19,tx,ty:ty-15,life:.22,maxLife:.22});
      for(const e of this.enemies){if(e.hp<=0)continue;const along=((e.x-p.x)*dx+(e.y-p.y)*dy)/d,side=Math.abs((e.x-p.x)*dy-(e.y-p.y)*dx)/d;if(along<0||along>range+e.radius||side>e.radius+w.width/2)continue;const hit=this.damageFor(e,w.damage);this.hitEnemy(e,hit.damage,hit.crit);if(this.ended)break;}
    }else if(w.pattern==='orb'){
      this.projectiles.push({kind:'orb',x:p.x,y:p.y-19,tx:target.x,ty:target.y-15,life:3,speed:310});
    }else if(w.pattern==='melee'){
      if(this.kit==='warrior')target.marks=Math.min(6,(target.marks||0)+1);const hit=this.damageFor(target,w.damage);this.hitEnemy(target,hit.damage,hit.crit);this.effects.push({kind:'slash',x:p.x+(this.shotIndex%2?8:-8),y:p.y-15,tx:target.x,ty:target.y-15,life:.18,maxLife:.18});
    }else{
      const hit=this.damageFor(target,w.damage);this.projectiles.push({kind:w.pattern,x:p.x+(w.pattern==='bullet'?(this.shotIndex%2?9:-9):0),y:p.y-19,target,damage:hit.damage,crit:hit.crit,life:2,speed:w.pattern==='bullet'?900:670});
    }
    this.tone(w.pattern==='melee'?280:w.pattern==='beam'?540:820,.035,.008);
  }
  updateProjectiles(dt){
    for(const a of this.projectiles){
      if(this.ended)break;
      if(a.kind!=='orb'&&(!a.target||a.target.hp<=0)){a.life=0;continue;}
      const tx=a.kind==='orb'?a.tx:a.target.x,ty=a.kind==='orb'?a.ty:a.target.y-15,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),step=a.speed*dt;
      a.angle=Math.atan2(dy,dx);
      if(d<=Math.max(12,step)){
        a.x=tx;a.y=ty;a.life=0;
        if(a.kind==='orb'){const radius=this.weapon.radius*(1+this.s.range/100);this.effects.push({kind:'blast',x:tx,y:ty+15,radius,life:.4,maxLife:.4});this.particles(tx,ty,12,'#b5e5eb');for(const e of this.enemies){if(e.hp>0&&Math.hypot(e.x-tx,e.y-15-ty)<=radius+e.radius){const hit=this.damageFor(e,this.weapon.damage);this.hitEnemy(e,hit.damage,hit.crit);if(this.ended)break;}}}
        else this.hitEnemy(a.target,a.damage,a.crit);
      }else{a.x+=dx/d*step;a.y+=dy/d*step;a.life-=dt;}
    }
    this.projectiles=this.projectiles.filter(a=>a.life>0);
  }
  drawHeldWeapon(){
    const g=this.ctx,id=this.weapon.id;
    if(id==='bow'){g.strokeStyle='#b9a062';g.lineWidth=3;g.beginPath();g.arc(8,-18,23,-1.1,1.1);g.stroke();g.strokeStyle='#e7d7a8';g.lineWidth=1;g.beginPath();g.moveTo(18,-38);g.lineTo(13,-18);g.lineTo(18,2);g.stroke();}
    if(id==='pistols'){g.fillStyle='#aabcb5';g.fillRect(-24,-29,16,6);g.fillRect(12,-23,18,6);g.fillStyle='#887554';g.fillRect(-15,-24,5,11);g.fillRect(13,-18,5,10);}
    if(id==='staff'){g.strokeStyle='#a28c64';g.lineWidth=3;g.beginPath();g.moveTo(22,-45);g.lineTo(20,8);g.stroke();g.fillStyle='#cbb0ed';g.beginPath();g.moveTo(22,-58);g.lineTo(29,-48);g.lineTo(22,-38);g.lineTo(15,-48);g.closePath();g.fill();}
    if(id==='tome'){g.fillStyle='#638798';g.fillRect(12,-28,22,26);g.strokeStyle='#d8e9dc';g.lineWidth=2;g.strokeRect(14,-26,18,22);g.beginPath();g.moveTo(23,-26);g.lineTo(23,-4);g.stroke();g.fillStyle='#abdee0';g.beginPath();g.arc(23,-16,4,0,Math.PI*2);g.fill();}
    if(id==='blades'){g.strokeStyle='#dbe0c8';g.lineWidth=4;g.beginPath();g.moveTo(-16,-10);g.lineTo(-24,-42);g.moveTo(17,-9);g.lineTo(28,-40);g.stroke();g.strokeStyle='#b99c69';g.lineWidth=3;g.beginPath();g.moveTo(-22,-13);g.lineTo(-10,-16);g.moveTo(12,-16);g.lineTo(25,-13);g.stroke();}
    if(id==='swordshield'){g.strokeStyle='#dbe0c8';g.lineWidth=4;g.beginPath();g.moveTo(21,0);g.lineTo(27,-42);g.stroke();g.strokeStyle='#b99c69';g.lineWidth=4;g.beginPath();g.moveTo(15,-6);g.lineTo(31,-4);g.stroke();g.fillStyle='#567a62';g.strokeStyle='#d2cca0';g.lineWidth=2;g.beginPath();g.moveTo(-22,-29);g.lineTo(-9,-23);g.lineTo(-10,-7);g.lineTo(-22,3);g.lineTo(-34,-7);g.lineTo(-35,-23);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-22,-24);g.lineTo(-22,-3);g.stroke();}
  }

}

