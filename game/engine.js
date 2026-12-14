window.LK_LEVELS=[{"title":"Primeiros passos","sub":"Treino","wall":0,"keeper":0,"need":2,"anchor":"#jornada","futsal":false},{"title":"Calibrando a canhota","sub":"Força e efeito","wall":2,"keeper":1,"need":2,"anchor":"#destaque","futsal":false},{"title":"Copa Base Baby","sub":"Gre-Nal","wall":3,"keeper":2,"need":3,"anchor":"#destaque","futsal":false},{"title":"Gaúchão NOLIGAFI","sub":"Precisão sob pressão","wall":4,"keeper":3,"need":3,"anchor":"#conquistas","futsal":false},{"title":"Sul-Brasileiro BG26","sub":"Desafio da decisão","wall":4,"keeper":4,"need":4,"anchor":"#sul-brasileiro-bg26","futsal":false},{"title":"Estadual LSRDF","sub":"Futsal","wall":3,"keeper":5,"need":4,"anchor":"#estadual-lsrdf-2026","futsal":true}];
window.LK_ENGINE=(function makeEngine(levels){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function shot(input,l,k){
  const power=clamp(input.power,.15,1),bend=clamp(input.bend,-1,1),x=clamp(input.x,-12,12)+bend*.55,z=clamp(input.z,-1,8)-(1-power)*.55,lift=1.65+power*1.3;
  const path=t=>({x:x*t+bend*3*Math.sin(Math.PI*t),z:Math.max(0,z*t+4*lift*t*(1-t))});
  let result="gol",stop=1;const wall=path(.53);
  if(power<.24){result="fraco";stop=.56}
  else if(l.wall&&Math.abs(wall.x)<l.wall*.62+.24&&wall.z<2.65){result="barreira";stop=.53}
  else if(Math.abs(x)>6.7||z>4.8||z<.12)result="fora";
  else if(Math.abs(Math.abs(x)-6.7)<.22||Math.abs(z-4.8)<.2)result="trave";
  else if(l.keeper){const end=k+clamp(x-k,-1-l.keeper*.22,1+l.keeper*.22);if(Math.abs(x-end)<.8+l.keeper*.13+(1-power)*.7&&z<3.2+l.keeper*.18){result="defesa";stop=.97}}
  return {result,stop,path,x,z,power,bend,points:result==="gol"?(Math.abs(x)>4.5&&z>3.2?200:Math.abs(bend)>.35?150:100):0};
 }
 const stars=(goals,need)=>goals>=5?3:goals>=need+1?2:goals>=need?1:0;
 const unlocked=(records,i)=>i===0||(!!records[i-1]?.stars&&unlocked(records,i-1));
 function finish(records,i,points,goals){const old=records[i]||{score:0,stars:0,goals:0};return {...records,[i]:{score:Math.max(old.score,points),stars:Math.max(old.stars,stars(goals,levels[i].need)),goals:Math.max(old.goals,goals)}}}
 return {clamp,shot,stars,unlocked,finish};
})(window.LK_LEVELS);
