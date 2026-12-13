// Seeded branching map: 8 floors, boss on top.
export function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0;a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const TYPES=['battle','battle','battle','elite','rest','shop','event'];
export function genMap(rng){
 const floors=[];
 for(let f=0;f<8;f++){
  const n=f===7?1:3+Math.floor(rng()*2), row=[];
  for(let i=0;i<n;i++){
   let type=f===7?'boss':f===0?'battle':f===6?'rest':TYPES[Math.floor(rng()*TYPES.length)];
   row.push({id:`${f}-${i}`,floor:f,col:i,type,x:12+ (n===1?38:i*(76/(n-1)))+(rng()*6-3),y:94-f*11.5,edges:[]});
  }
  floors.push(row);
 }
 for(let f=0;f<7;f++) for(const node of floors[f]){
   const next=floors[f+1];
   const near=next.map((m,i)=>[Math.abs(m.x-node.x),i]).sort((a,b)=>a[0]-b[0]);
   node.edges.push(near[0][1]); if(rng()<0.55&&near[1]) node.edges.push(near[1][1]);
   node.edges=[...new Set(node.edges)];
 }
 // ensure every node reachable-ish
 for(let f=1;f<8;f++) floors[f].forEach((m,i)=>{ if(!floors[f-1].some(n=>n.edges.includes(i))){ const p=floors[f-1][Math.floor(rng()*floors[f-1].length)]; p.edges.push(i);} });
 return floors;
}
export const NODE_ICON={battle:'⚔',elite:'☠',rest:'🔥',shop:'🪙',event:'?',boss:'♛'};
export const NODE_NAME={battle:'Battle',elite:'Elite',rest:'Rest Site',shop:'Shop',event:'Unknown',boss:'BOSS'};
