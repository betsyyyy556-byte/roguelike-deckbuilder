// Enemy templates + original SVG portraits drawn from shapes.
export const ENEMIES = {
 cultist:{name:'Ash Cultist',hp:42,color:'#b3541e',kind:'hood',moves:[['buff',3],['attack',6],['attack',9]]},
 slime:{name:'Cinder Slime',hp:34,color:'#7a9e43',kind:'slime',moves:[['attack',7],['debuff',1],['attack',10]]},
 bat:{name:'Gloom Bat',hp:28,color:'#6b5b95',kind:'bat',moves:[['attack',5],['attack',5],['buff',2]]},
 knight:{name:'Hollow Knight',hp:58,color:'#8d99ae',kind:'knight',moves:[['attack',11],['defend',10],['attack',14]]},
 spider:{name:'Ember Widow',hp:46,color:'#a4133c',kind:'spider',moves:[['debuff',2],['attack',8],['attack',12]]},
 golem:{name:'Basalt Golem',hp:78,color:'#5c6770',kind:'golem',moves:[['defend',14],['attack',16],['buff',3]]},
 wraith:{name:'Veil Wraith',hp:52,color:'#4cc9f0',kind:'wraith',moves:[['attack',9],['debuff',2],['attack',15]]},
 boss:{name:'THE EMBER SOVEREIGN',hp:150,color:'#e85d04',kind:'boss',moves:[['attack',14],['buff',3],['attack',20],['defend',16]]},
};
export function portrait(e){
 const c=e.color, k=e.kind;
 const eyes=`<circle cx="42" cy="48" r="5" fill="#ffe66d"/><circle cx="62" cy="48" r="5" fill="#ffe66d"/>`;
 let body='';
 if(k==='slime') body=`<path d="M12 88 Q10 40 52 34 Q94 40 92 88 Z" fill="${c}"/><circle cx="34" cy="66" r="7" fill="#ffffff55"/><circle cx="70" cy="76" r="5" fill="#ffffff44"/>`;
 else if(k==='bat') body=`<path d="M52 40 L8 18 L20 52 L4 58 L34 74 L52 62 L70 74 L100 58 L84 52 L96 18 Z" fill="${c}"/><ellipse cx="52" cy="58" rx="17" ry="24" fill="#3a2e5c"/>`;
 else if(k==='spider') body=`<g stroke="${c}" stroke-width="6" fill="none"><path d="M34 58 L8 38M34 70 L6 72M70 58 L96 38M70 70 L98 72M38 82 L18 98M66 82 L86 98"/></g><ellipse cx="52" cy="66" rx="26" ry="24" fill="${c}"/><circle cx="52" cy="42" r="14" fill="#590d22"/>`;
 else if(k==='knight') body=`<path d="M30 96 L34 44 L52 26 L70 44 L74 96 Z" fill="${c}"/><rect x="40" y="44" width="24" height="8" fill="#222"/><path d="M52 26 L52 6 L70 14 L52 20" fill="#c1121f"/><rect x="78" y="30" width="6" height="56" fill="#d9d9d9"/>`;
 else if(k==='golem') body=`<path d="M22 96 L26 48 L40 30 L66 30 L80 48 L84 96 Z" fill="${c}"/><path d="M26 48 L8 78 L22 84 L32 62M80 48 L98 78 L84 84 L74 62" fill="#495057"/><path d="M40 30 L52 48 L66 30" stroke="#ffb703" stroke-width="4" fill="none"/>`;
 else if(k==='wraith') body=`<path d="M28 96 Q24 36 52 24 Q80 36 76 96 L64 84 L52 96 L40 84 Z" fill="${c}" opacity=".85"/>`;
 else if(k==='boss') body=`<path d="M24 98 L30 46 L14 20 L40 34 L52 12 L64 34 L90 20 L74 46 L80 98 Z" fill="${c}"/><path d="M36 98 Q52 60 68 98Z" fill="#370617"/><circle cx="52" cy="72" r="9" fill="#ffba08"/>`;
 else body=`<path d="M26 98 Q28 34 52 22 Q76 34 78 98Z" fill="${c}"/><ellipse cx="52" cy="50" rx="16" ry="19" fill="#2b2118"/>`;
 return `<svg viewBox="0 0 104 104" class="portrait">${body}${eyes}<path d="M42 66 Q52 72 62 66" stroke="#111" stroke-width="3" fill="none"/></svg>`;
}
export const INTENT_ICON={attack:'⚔',defend:'⛨',buff:'⬆',debuff:'☠'};
export function intentText(it){ return it[0]==='attack'?`Attack ${it[1]}`:it[0]==='defend'?`Block ${it[1]}`:it[0]==='buff'?`Gain ${it[1]} Strength`:`Apply ${it[1]} Weak`; }
