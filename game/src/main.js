import {CARDS,POOL,cardOf,needsTarget} from './cards.js';
import {ENEMIES,portrait,INTENT_ICON,intentText} from './enemies.js';
import {mulberry,genMap,NODE_ICON,NODE_NAME} from './map.js';

const q=new URLSearchParams(location.search);
const seed=parseInt(q.get('seed')||'7',10)||7;
let rng=mulberry(seed);
const ri=n=>Math.floor(rng()*n), pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const $=s=>document.querySelector(s);
let uid=1;
const inst=id=>({uid:uid++,id,up:false});

let S;
function newRun(){
 rng=mulberry(seed);
 S={screen:'title',hp:75,maxhp:75,gold:99,floor:0,node:null,visited:new Set(),map:genMap(rng),
  deck:[...Array(5)].map(()=>inst('strike')).concat([...Array(4)].map(()=>inst('defend')),[inst('bash')]),
  relics:['Ember Charm (+1 max Energy on turn 1)'],msg:'',fx:[],sel:null,combat:null,reward:null,shop:null,event:null,turn:0};
}
function startCombat(kind){
 const pools={battle:[['cultist'],['slime','bat'],['spider'],['bat','bat','slime'],['wraith'],['knight']],
  elite:[['golem'],['knight','cultist'],['wraith','spider']],boss:[['boss']]};
 const ids=pick(pools[kind]||pools.battle);
 const scale=kind==='boss'?1:1+S.floor*0.06;
 S.combat={kind,turn:1,energy:4,maxEnergy:3,block:0,strength:0,weak:0,
  draw:shuffle([...S.deck]),hand:[],discard:[],exhaust:[],
  enemies:ids.map(id=>{const t=ENEMIES[id];const hp=Math.round(t.hp*scale);return{...t,id,hp,maxhp:hp,block:0,strength:0,vuln:0,weak:0,poison:0,mi:ri(t.moves.length),intent:null};})};
 S.screen='combat'; S.sel=null; drawCards(5); setIntents();
 S.msg=kind==='boss'?'The Ember Sovereign rises!':kind==='elite'?'An elite blocks the way!':'Enemies approach!';
}
function setIntents(){ for(const e of S.combat.enemies) if(e.hp>0) e.intent=e.moves[e.mi%e.moves.length]; }
function drawCards(n){ const c=S.combat; for(let i=0;i<n;i++){ if(!c.draw.length){c.draw=shuffle(c.discard);c.discard=[];} if(c.draw.length&&c.hand.length<10)c.hand.push(c.draw.pop()); } }
function dmgEnemy(e,amount){ let d=amount; if(e.vuln>0)d=Math.floor(d*1.5);
 const blocked=Math.min(e.block,d); e.block-=blocked; d-=blocked; e.hp-=d;
 S.fx.push({t:'-'+(d+blocked),x:62+ri(28),y:26+ri(18),cls:'dmg'}); if(e.hp<=0)S.fx.push({t:'SLAIN',x:70,y:18,cls:'kill'}); }
function playCard(handIdx,target){
 const c=S.combat, cardInst=c.hand[handIdx]; if(!cardInst)return; const card=cardOf(cardInst);
 if(card.cost>c.energy){S.msg='Not enough Energy!';render();return;}
 if(needsTarget(card)&&!target){S.sel=handIdx;S.msg='Choose a target →';render();return;}
 c.energy-=card.cost; c.hand.splice(handIdx,1); S.sel=null; const f=card.fx;
 const targets=f.aoe?c.enemies.filter(e=>e.hp>0):target?[target]:[];
 for(const e of targets){ const hits=f.hits||1;
   if(f.dmg)for(let h=0;h<hits;h++)if(e.hp>0)dmgEnemy(e,Math.max(0,f.dmg+c.strength));
   if(f.vuln)e.vuln+=f.vuln; if(f.weak)e.weak+=f.weak; if(f.poison)e.poison+=f.poison; }
 if(f.block)c.block+=f.block; if(f.strength)c.strength+=f.strength; if(f.energy)c.energy+=f.energy;
 if(f.heal)S.hp=Math.min(S.maxhp,S.hp+f.heal); if(f.selfDmg)S.hp-=f.selfDmg; if(f.draw)drawCards(f.draw);
 (f.exhaust?c.exhaust:c.discard).push(cardInst);
 S.msg=`Played ${card.name}.`; checkCombatEnd(); render();
}
function checkCombatEnd(){ const c=S.combat; if(!c)return;
 if(S.hp<=0){S.screen='end';S.won=false;return;}
 if(c.enemies.every(e=>e.hp<=0)){ const gold=c.kind==='boss'?0:c.kind==='elite'?55+ri(30):18+ri(22); S.gold+=gold;
  if(c.kind==='boss'){S.screen='end';S.won=true;return;}
  S.reward={gold,cards:shuffle([...POOL]).slice(0,3),relic:c.kind==='elite'?pick(['Iron Heart (+8 Max HP)','Vampire Fang (heal 2 on kill)','Lucky Coin (+30 gold)']):null};
  if(S.reward.relic){S.relics.push(S.reward.relic); if(S.reward.relic.startsWith('Iron')){S.maxhp+=8;S.hp+=8;} if(S.reward.relic.startsWith('Lucky'))S.gold+=30;}
  S.screen='reward'; } }
function endTurn(){ const c=S.combat; c.discard.push(...c.hand); c.hand=[];
 for(const e of c.enemies){ if(e.hp<=0)continue;
  if(e.poison>0){e.hp-=e.poison;S.fx.push({t:'☠-'+e.poison,x:70,y:22,cls:'poison'});e.poison--; if(e.hp<=0)continue;}
  const [kind,v]=e.intent;
  if(kind==='attack'){let d=v+e.strength; if(e.weak>0)d=Math.floor(d*0.75); const b=Math.min(c.block,d);c.block-=b;S.hp-=(d-b);S.fx.push({t:'-'+(d-b),x:14,y:40,cls:'hurt'});}
  else if(kind==='defend')e.block+=v; else if(kind==='buff')e.strength+=v; else if(kind==='debuff')c.weak+=v;
  e.mi++; if(e.vuln>0)e.vuln--; if(e.weak>0)e.weak--; }
 if(S.hp<=0){S.screen='end';S.won=false;render();return;}
 c.turn++; c.block=0; c.energy=c.maxEnergy; if(c.weak>0)c.weak--; drawCards(5); setIntents(); S.msg=`Turn ${c.turn}`; checkCombatEnd(); render(); }
function enterNode(node){ S.node=node; S.floor=node.floor+1; S.visited.add(node.id);
 if(node.type==='battle'||node.type==='elite'||node.type==='boss')startCombat(node.type);
 else if(node.type==='rest')S.screen='rest';
 else if(node.type==='shop'){S.shop={cards:shuffle([...POOL]).slice(0,4).map(id=>({id,price:45+ri(45),sold:false})),removed:false};S.screen='shop';}
 else {S.event=pick([
   {t:'A shrine of cinders hums. Offer blood?',a:'Lose 6 HP, gain a rare card',b:'Take 40 gold and leave',fa:()=>{S.hp-=6;S.deck.push(inst(pick(['nova','drain','phoenix','plague'])));},fb:()=>{S.gold+=40;}},
   {t:'A wounded pilgrim begs for help.',a:'Heal them (gain 12 HP blessing)',b:'Rob them (+60 gold, lose 5 HP)',fa:()=>{S.hp=Math.min(S.maxhp,S.hp+12);},fb:()=>{S.gold+=60;S.hp-=5;}},
   {t:'Ancient forge, still warm.',a:'Upgrade a random card',b:'Rest (+15 HP)',fa:()=>{const u=S.deck.filter(c=>!c.up);if(u.length)pick(u).up=true;},fb:()=>{S.hp=Math.min(S.maxhp,S.hp+15);}}]);
  S.screen='event';}
 render(); }
function available(){ if(!S.node)return S.map[0]; if(S.node.floor>=7)return[];
 return S.node.edges.map(i=>S.map[S.node.floor+1][i]); }
function toMap(){ S.screen='map'; S.combat=null; render(); }

/* ---------- rendering ---------- */
const ART={sword:'⚔',shield:'⛨',hammer:'🔨',axe:'🪓',fangs:'🦷',dart:'🎯',cloak:'🧥',flame:'🔥',hex:'✦',maul:'⚒',whirl:'🌀',wall:'🧱',eye:'👁',blood:'🩸',anvil:'⚒',bloom:'🌸',star:'★',phoenix:'🦅',rapier:'🗡',siphon:'☾'};
function cardHTML(cardInst,i,opts={}){ const c=cardOf(cardInst);
 return `<div class="card ${c.type} ${c.rarity} ${opts.sel?'sel':''} ${opts.disabled?'dim':''}" ${opts.onclick?`onclick="${opts.onclick}"`:''}>
  <div class="cost">${c.cost}</div><div class="cname">${c.name}</div>
  <div class="cart">${ART[c.art]||'✦'}</div><div class="ctype">${c.type} · ${c.rarity}</div>
  <div class="ctext">${c.text}</div>${i!==undefined?`<div class="key">${i+1}</div>`:''}</div>`; }
function topbar(){ return `<div class="topbar"><span class="logo">🔥 EMBERFALL DEPTHS</span>
 <span>❤ ${Math.max(0,S.hp)}/${S.maxhp}</span><span>🪙 ${S.gold}</span><span>🂡 Deck ${S.deck.length}</span>
 <span>Floor ${S.floor}/8</span><span class="relics" title="${S.relics.join(', ')}">✦ ${S.relics.length} relic${S.relics.length>1?'s':''}</span>
 <button onclick="G.restart()">↻ Restart</button></div>`; }
function heroSVG(){return `<svg viewBox="0 0 104 104" class="portrait"><path d="M28 98 Q30 40 52 28 Q74 40 76 98Z" fill="#31572c"/><ellipse cx="52" cy="46" rx="15" ry="17" fill="#e8c39e"/><path d="M36 38 Q52 18 68 38 L64 28 Q52 20 40 28Z" fill="#606c38"/><rect x="76" y="18" width="6" height="58" rx="3" fill="#d9d9d9" transform="rotate(18 79 47)"/><circle cx="46" cy="46" r="3" fill="#222"/><circle cx="58" cy="46" r="3" fill="#222"/></svg>`;}
function combatHTML(){ const c=S.combat;
 return `${topbar()}<div class="arena">
  <div class="hero"><div class="intent hero-intent">Turn ${c.turn}</div>${heroSVG()}
   <div class="ename">The Ember Knight</div>
   <div class="hpbar"><i style="width:${Math.max(0,S.hp/S.maxhp*100)}%"></i><b>${Math.max(0,S.hp)}/${S.maxhp}</b></div>
   <div class="status">${c.block?`⛨ Block ${c.block} `:''}${c.strength?`⬆ Str ${c.strength} `:''}${c.weak?`☠ Weak ${c.weak}`:''}</div></div>
  <div class="enemies">${c.enemies.map((e,i)=>`<div class="enemy ${e.hp<=0?'dead':''} ${S.sel!==null&&e.hp>0?'targetable':''}" onclick="G.target(${i})">
   ${e.hp>0?`<div class="intent ${e.intent[0]}">${INTENT_ICON[e.intent[0]]} ${intentText(e.intent)}</div>`:''}
   ${portrait(e)}<div class="ename">${e.name}</div>
   <div class="hpbar enemy-hp"><i style="width:${Math.max(0,e.hp/e.maxhp*100)}%"></i><b>${Math.max(0,e.hp)}/${e.maxhp}</b></div>
   <div class="status">${e.block?`⛨ ${e.block} `:''}${e.strength?`⬆ ${e.strength} `:''}${e.vuln?`💥 Vuln ${e.vuln} `:''}${e.weak?`☠ Weak ${e.weak} `:''}${e.poison?`🧪 Poison ${e.poison}`:''}</div></div>`).join('')}</div>
  ${S.fx.map(f=>`<div class="fx ${f.cls}" style="left:${f.x}%;top:${f.y}%">${f.t}</div>`).join('')}
 </div>
 <div class="msg">${S.msg}</div>
 <div class="handbar">
  <div class="pile">🂠<br>Draw<br><b>${c.draw.length}</b></div>
  <div class="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div>Energy</div>
  <div class="hand">${c.hand.map((ci,i)=>cardHTML(ci,i,{sel:S.sel===i,disabled:cardOf(ci).cost>c.energy,onclick:`G.play(${i})`})).join('')}</div>
  <div class="pile">🗑<br>Discard<br><b>${c.discard.length}</b>${c.exhaust.length?`<br>Exhaust ${c.exhaust.length}`:''}</div>
  <button class="endturn" onclick="G.endTurn()">End Turn ⏎</button>
 </div>`; }
function mapHTML(){ const avail=new Set(available().map(n=>n.id));
 let lines=''; for(const row of S.map)for(const n of row)for(const ei of n.edges){const m=S.map[n.floor+1][ei];
  lines+=`<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" class="${S.visited.has(n.id)&&avail.has(m.id)?'edge hot':'edge'}"/>`;}
 return `${topbar()}<h2 class="screen-title">Choose your path — Floor ${S.floor+1} of 8</h2>
 <div class="mapwrap"><svg class="maplines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
 ${S.map.flat().map(n=>`<button class="node ${n.type} ${avail.has(n.id)?'avail':''} ${S.visited.has(n.id)?'visited':''} ${S.node&&S.node.id===n.id?'here':''}"
   style="left:${n.x}%;top:${n.y}%" ${avail.has(n.id)?`onclick="G.node('${n.id}')"`:'disabled'} title="${NODE_NAME[n.type]}">
   ${NODE_ICON[n.type]}<small>${NODE_NAME[n.type]}</small></button>`).join('')}
 </div><div class="legend">⚔ Battle &nbsp; ☠ Elite (relic!) &nbsp; 🔥 Rest &nbsp; 🪙 Shop &nbsp; ? Unknown &nbsp; ♛ Boss — glowing nodes are reachable</div>`; }
function rewardHTML(){ return `${topbar()}<div class="panel"><h2>🏆 Victory! +${S.reward.gold} gold</h2>
 ${S.reward.relic?`<p class="relic-gain">Relic gained: ✦ ${S.reward.relic}</p>`:''}
 <p>Choose a card to add to your deck:</p><div class="choices">
 ${S.reward.cards.map(id=>cardHTML(inst(id),undefined,{onclick:`G.reward('${id}')`})).join('')}</div>
 <button class="big" onclick="G.reward(null)">Skip</button></div>`; }
function restHTML(){ const up=S.deck.filter(c=>!c.up);
 return `${topbar()}<div class="panel"><h2>🔥 Rest Site</h2><p>The embers are warm. HP ${S.hp}/${S.maxhp}</p>
 <div class="choices"><button class="big" onclick="G.rest('heal')">Rest<br><small>Heal ${Math.floor(S.maxhp*0.3)} HP</small></button>
 <button class="big" onclick="G.rest('upgrade')">Smith<br><small>Upgrade a card</small></button></div>
 <div id="upgrade-list"></div></div>`; }
function shopHTML(){ return `${topbar()}<div class="panel wide"><h2>🪙 The Ash Merchant — ${S.gold} gold</h2>
 <div class="choices">${S.shop.cards.map((s,i)=>`<div class="shopitem">${cardHTML(inst(s.id))}
  <button ${s.sold||S.gold<s.price?'disabled':''} onclick="G.buy(${i})">${s.sold?'SOLD':s.price+' gold'}</button></div>`).join('')}</div>
 <button class="big" ${S.shop.removed||S.gold<75?'disabled':''} onclick="G.removeCard()">Remove a card — 75 gold</button>
 <button class="big" onclick="G.toMap()">Leave</button><div id="remove-list"></div></div>`; }
function render(){ const app=$('#app'); S.fx=S.fx.slice(-6);
 if(S.screen==='title')app.innerHTML=`<div class="title"><div class="title-art">🔥♛🔥</div>
  <h1>EMBERFALL<br>DEPTHS</h1><p class="sub">A roguelike deckbuilder. Climb 8 floors, forge your deck,<br>slay the Ember Sovereign.</p>
  <button class="big glow" onclick="G.begin()">▶ Begin the Climb</button>
  <p class="how">🖱 Click cards & enemies · ⌨ 1–9 play card · Enter end turn · Esc cancel<br>
  ⚔ attacks · ⛨ block · 💥 vulnerable · ☠ weak · 🧪 poison · ✦ relics</p></div>`;
 else if(S.screen==='map')app.innerHTML=mapHTML();
 else if(S.screen==='combat')app.innerHTML=combatHTML();
 else if(S.screen==='reward')app.innerHTML=rewardHTML();
 else if(S.screen==='rest')app.innerHTML=restHTML();
 else if(S.screen==='shop')app.innerHTML=shopHTML();
 else if(S.screen==='event')app.innerHTML=`${topbar()}<div class="panel"><h2>❓ Unknown</h2><p>${S.event.t}</p>
   <div class="choices"><button class="big" onclick="G.event(0)">${S.event.a}</button>
   <button class="big" onclick="G.event(1)">${S.event.b}</button></div></div>`;
 else if(S.screen==='end')app.innerHTML=`<div class="title"><div class="title-art">${S.won?'👑':'💀'}</div>
  <h1>${S.won?'THE SOVEREIGN FALLS':'YOU DIED'}</h1>
  <p class="sub">${S.won?'The depths cool. Dawn returns to Emberfall.':'The embers claim another knight on floor '+S.floor+'.'}<br>
  Deck: ${S.deck.length} cards · Gold: ${S.gold} · Relics: ${S.relics.length}</p>
  <button class="big glow" onclick="G.restart()">↻ New Run</button></div>`;
}
window.G={
 begin(){S.screen='map';render();},
 restart(){newRun();S.screen='map';render();},
 node(id){enterNode(S.map.flat().find(n=>n.id===id));},
 play(i){playCard(i,null);},
 target(i){if(S.sel!==null)playCard(S.sel,S.combat.enemies[i]);},
 endTurn(){endTurn();},
 reward(id){if(id)S.deck.push(inst(id));toMap();},
 rest(kind){if(kind==='heal'){S.hp=Math.min(S.maxhp,S.hp+Math.floor(S.maxhp*0.3));toMap();}
   else{$('#upgrade-list').innerHTML='<p>Choose a card to upgrade:</p><div class="choices wrap">'+
     S.deck.map((c,i)=>c.up?'':cardHTML(c,undefined,{onclick:`G.upgrade(${i})`})).join('')+'</div>';}},
 upgrade(i){S.deck[i].up=true;toMap();},
 buy(i){const s=S.shop.cards[i];S.gold-=s.price;s.sold=true;S.deck.push(inst(s.id));render();},
 removeCard(){$('#remove-list').innerHTML='<p>Choose a card to remove:</p><div class="choices wrap">'+
   S.deck.map((c,i)=>cardHTML(c,undefined,{onclick:`G.removed(${i})`})).join('')+'</div>';},
 removed(i){S.deck.splice(i,1);S.gold-=75;S.shop.removed=true;render();},
 event(i){(i?S.event.fb:S.event.fa)();if(S.hp<=0){S.screen='end';S.won=false;render();}else toMap();},
 toMap(){toMap();},
};
document.addEventListener('keydown',e=>{
 if(S.screen==='combat'){ if(e.key>='1'&&e.key<='9')playCard(+e.key-1,null);
  else if(e.key==='Enter')endTurn(); else if(e.key==='Escape'){S.sel=null;render();} }
 else if(e.key==='Enter'&&S.screen==='title')G.begin();
});
/* deterministic screenshot states */
newRun();
const shot=q.get('shot');
if(shot==='play'||shot==='combat'){ S.floor=3; startCombat('battle');
 // stage a rich mid-combat: damage, statuses, varied hand
 S.combat.enemies.forEach((e,i)=>{e.hp=Math.max(6,e.hp-14-i*5);e.vuln=i?0:2;e.poison=i?3:0;});
 if(S.combat.enemies.length<2){const t=ENEMIES.bat;S.combat.enemies.push({...t,id:'bat',hp:21,maxhp:34,block:0,strength:0,vuln:0,weak:0,poison:3,mi:0,intent:['attack',5]});}
 S.combat.hand=['bash','cleave','venom','shroud','surge'].map(inst); S.combat.energy=3; S.combat.block=8; S.combat.strength=2;
 S.hp=58; S.gold=143; S.msg='Your move — Bash applies Vulnerable, then strike hard!'; }
else if(shot==='boss'){ S.floor=8; startCombat('boss'); S.hp=44; S.gold=210;
 S.combat.hand=['nova','heavy','bulwark','might','insight'].map(inst); S.combat.enemies[0].hp=96;S.combat.enemies[0].maxhp=150; S.combat.enemies[0].vuln=2; S.combat.block=12;
 S.msg='Final floor — slay the Ember Sovereign!'; }
else if(shot==='map'){ S.screen='map'; S.floor=3; S.hp=61; S.gold=143;
 S.node=S.map[2][1]; S.visited=new Set([S.map[0][1].id,S.map[1][1].id,S.map[2][1].id]); }
else if(shot==='reward'){ S.screen='reward'; S.floor=4; S.hp=52; S.gold=187;
 S.reward={gold:64,cards:['nova','plague','drain'],relic:'Iron Heart (+8 Max HP)'}; }
else if(shot==='end'){ S.screen='end'; S.won=true; S.floor=8; S.gold=230; }
render();
