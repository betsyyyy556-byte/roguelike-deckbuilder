// Card pool. fx keys: dmg,hits,block,vuln,weak,poison,draw,energy,strength,aoe,heal,exhaust,selfDmg
export const CARDS = {
 strike:{name:'Strike',cost:1,type:'attack',rarity:'starter',art:'sword',fx:{dmg:6},text:'Deal 6 damage.'},
 defend:{name:'Defend',cost:1,type:'skill',rarity:'starter',art:'shield',fx:{block:5},text:'Gain 5 Block.'},
 bash:{name:'Ember Bash',cost:2,type:'attack',rarity:'starter',art:'hammer',fx:{dmg:8,vuln:2},text:'Deal 8 damage. Apply 2 Vulnerable.'},
 cleave:{name:'Cinder Cleave',cost:1,type:'attack',rarity:'common',art:'axe',fx:{dmg:7,aoe:1},text:'Deal 7 damage to ALL enemies.'},
 twin:{name:'Twin Fangs',cost:1,type:'attack',rarity:'common',art:'fangs',fx:{dmg:4,hits:2},text:'Deal 4 damage twice.'},
 venom:{name:'Venom Dart',cost:1,type:'attack',rarity:'common',art:'dart',fx:{dmg:3,poison:4},text:'Deal 3 damage. Apply 4 Poison.'},
 shroud:{name:'Ash Shroud',cost:1,type:'skill',rarity:'common',art:'cloak',fx:{block:7,draw:1},text:'Gain 7 Block. Draw 1 card.'},
 surge:{name:'Kindle Surge',cost:0,type:'skill',rarity:'common',art:'flame',fx:{energy:1,exhaust:1},text:'Gain 1 Energy. Exhaust.'},
 weaken:{name:'Hex of Rust',cost:1,type:'skill',rarity:'common',art:'hex',fx:{weak:2,vuln:1},text:'Apply 2 Weak and 1 Vulnerable.'},
 heavy:{name:'Obsidian Maul',cost:2,type:'attack',rarity:'uncommon',art:'maul',fx:{dmg:16},text:'Deal 16 damage.'},
 whirl:{name:'Ember Whirl',cost:2,type:'attack',rarity:'uncommon',art:'whirl',fx:{dmg:5,hits:3},text:'Deal 5 damage 3 times.'},
 bulwark:{name:'Iron Bulwark',cost:2,type:'skill',rarity:'uncommon',art:'wall',fx:{block:14},text:'Gain 14 Block.'},
 insight:{name:'Deep Insight',cost:1,type:'skill',rarity:'uncommon',art:'eye',fx:{draw:3,exhaust:1},text:'Draw 3 cards. Exhaust.'},
 ritual:{name:'Blood Ritual',cost:0,type:'skill',rarity:'uncommon',art:'blood',fx:{energy:2,selfDmg:3,exhaust:1},text:'Lose 3 HP. Gain 2 Energy. Exhaust.'},
 might:{name:'Forgemaster Might',cost:1,type:'power',rarity:'uncommon',art:'anvil',fx:{strength:2},text:'Gain 2 Strength.'},
 plague:{name:'Plague Bloom',cost:2,type:'skill',rarity:'rare',art:'bloom',fx:{poison:6,aoe:1},text:'Apply 6 Poison to ALL enemies.'},
 nova:{name:'Starfall Nova',cost:3,type:'attack',rarity:'rare',art:'star',fx:{dmg:22,aoe:1,exhaust:1},text:'Deal 22 damage to ALL enemies. Exhaust.'},
 phoenix:{name:'Phoenix Heart',cost:2,type:'power',rarity:'rare',art:'phoenix',fx:{strength:1,heal:6},text:'Heal 6 HP. Gain 1 Strength.'},
 riposte:{name:'Riposte',cost:1,type:'attack',rarity:'common',art:'rapier',fx:{dmg:5,block:5},text:'Deal 5 damage. Gain 5 Block.'},
 drain:{name:'Soul Siphon',cost:2,type:'attack',rarity:'rare',art:'siphon',fx:{dmg:10,heal:5},text:'Deal 10 damage. Heal 5 HP.'},
};
export const POOL = Object.keys(CARDS).filter(id=>CARDS[id].rarity!=='starter');
export function upgraded(id){ const c={...CARDS[id],fx:{...CARDS[id].fx},up:true,name:CARDS[id].name+'+'};
 if(c.fx.dmg)c.fx.dmg+=3; if(c.fx.block)c.fx.block+=3; if(c.fx.poison)c.fx.poison+=2;
 if(c.fx.draw)c.fx.draw+=1; if(c.fx.strength)c.fx.strength+=1; if(c.fx.heal)c.fx.heal+=3;
 c.text=c.text.replace(/\d+/g,n=>String(+n+ (c.fx.dmg?3:2))); return c; }
export function cardOf(inst){ return inst.up?upgraded(inst.id):CARDS[inst.id]; }
export function needsTarget(c){ return !c.fx.aoe && (c.fx.dmg||c.fx.vuln||c.fx.weak||c.fx.poison); }
