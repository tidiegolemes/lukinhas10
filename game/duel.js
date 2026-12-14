(function(root){
"use strict";
const rules={
 level(seed){return {title:"Duelo Lukinhas10",sub:"5 cobranças iguais para todos",wall:3+(seed%3),keeper:4+(seed%3),need:3,anchor:"#conquistas",futsal:seed%4===0};},
 keeper(seed,i){let x=(seed^Math.imul(i+1,0x9e3779b9))>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return (((x>>>0)%10001)/10000*2-1)*2.5;},
 validInput(v){return v&&["x","z","power","bend"].every(k=>typeof v[k]==="number"&&Number.isFinite(v[k]))&&Math.abs(v.x)<=12&&v.z>=-1&&v.z<=8&&v.power>=.15&&v.power<=1&&Math.abs(v.bend)<=1;},
 normalize(v){return {x:Math.max(-12,Math.min(12,v.x)),z:Math.max(-1,Math.min(8,v.z)),power:Math.max(.15,Math.min(1,v.power)),bend:Math.max(-1,Math.min(1,v.bend))};},
 tally(seed,inputs,E){if(!Number.isInteger(seed)||seed<1||seed>2147483647||!Array.isArray(inputs)||inputs.length!==5||!inputs.every(rules.validInput))throw Error("Rodada inválida");let score=0,goals=0,streak=0;const level=rules.level(seed);inputs.forEach((v,i)=>{const s=E.shot(v,level,rules.keeper(seed,i));score+=s.points;if(s.result==="gol"&&s.qualifies){goals++;streak++;if(streak%3===0)score+=300}else streak=0});if(goals===5)score+=500;return{score,goals};},
 parse(hash){const m=/^#duelo=([0-9]{1,10})\.([0-9]{1,4})$/.exec(hash||"");if(!m)return null;const seed=Number(m[1]),target=Number(m[2]);return Number.isInteger(seed)&&seed>0&&seed<=2147483647&&target>=0&&target<=1800?{seed,target}:null;},
 link(seed,score){return "https://www.lucasazambuja.com.br/game/#duelo="+seed+"."+score;}
};if(typeof module==="object"&&module.exports)module.exports=rules;else root.LK_DUEL=rules;
})(typeof window==="object"?window:globalThis);