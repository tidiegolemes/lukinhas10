(()=>{
"use strict";
const L=window.LK_LEVELS,E=window.LK_ENGINE,$=id=>document.getElementById(id),c=$("field"),g=c.getContext("2d"),W=420,H=490,BY=423,GY=181,KEY="lukinhas10-game-v1";
let data={records:{},best:0,daily:{}};
try{const old=JSON.parse(localStorage.getItem(KEY)||"null");if(old&&old.records)data={records:old.records,best:Number(old.best)||0,daily:old.daily||{}};}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){$("storage-note").textContent="Seu navegador não permitiu salvar a evolução.";}}
function day(){let d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
let index=0,mode="career",level=L[0],score=0,goals=0,shots=5,streak=0,drag=null,flight=null,ended=false,keeper=0,feedback="",install=null,frame=0;
const words={gol:"GOOOL!",fora:"FORA!",barreira:"NA BARREIRA!",defesa:"DEFENDEU!",trave:"NA TRAVE!",fraco:"CHUTE FRACO"};
function map(){
 const root=$("levels");root.replaceChildren();
 L.forEach((l,i)=>{
  const open=E.unlocked(data.records,i),r=data.records[i],b=document.createElement("button"),num=document.createElement("b"),copy=document.createElement("span"),title=document.createElement("strong"),sub=document.createElement("small"),star=document.createElement("span");
  b.type="button";b.className="level"+(mode==="career"&&i===index?" selected":"");b.disabled=!open;
  num.textContent=String(i+1).padStart(2,"0");title.textContent=l.title;sub.textContent=l.sub;copy.className="level-copy";copy.append(title,sub);
  star.className="stars";let n=r?r.stars:0;star.textContent=open?"★".repeat(n)+"☆".repeat(3-n):"🔒";b.append(num,copy,star);b.onclick=()=>start(i,"career",true);root.append(b);
 });
}
function ui(){
 $("score").textContent=score;$("goals").textContent=goals;$("shots").textContent=shots;$("record").textContent=Math.max(score,data.best);$("xp").textContent=Object.values(data.records).reduce((a,b)=>a+(Number(b.score)||0),0);
 $("stage").textContent=level.title;$("stage-sub").textContent=level.sub;$("target").textContent="Meta: "+level.need+" de 5 gols";$("progress").style.width=(5-shots)*20+"%";
 $("shoot").disabled=!!flight||ended;$("retry").disabled=!!flight;$("result").hidden=!ended;$("next").hidden=!(ended&&mode==="career"&&index<L.length-1&&E.unlocked(data.records,index+1));$("record-link").href="../"+level.anchor;$("daily").setAttribute("aria-pressed",String(mode==="daily"));
}
function start(i,m,scroll=false){
 if(m==="career"&&!E.unlocked(data.records,i))return;
 index=i;mode=m;level=L[i];
 if(m==="daily"){let n=Number(day().replace(/-/g,""));level={...L[n%L.length],title:"Desafio do dia",sub:"5 cobranças • recorde diário",need:3,wall:2+n%3,keeper:2+n%4};}
 score=0;goals=0;shots=5;streak=0;drag=null;flight=null;ended=false;feedback="";$("message").textContent="Arraste da bola até um ponto do gol e solte.";map();ui();if(scroll)$("play").scrollIntoView({block:"start",behavior:"smooth"});
}
function finish(){
 ended=true;if(goals===5)score+=500;data.best=Math.max(data.best,score);let stars=E.stars(goals,level.need);
 if(mode==="career")data.records=E.finish(data.records,index,score,goals);else data.daily={[day()]:Math.max(data.daily[day()]||0,score)};
 save();$("result-title").textContent=stars?"Desafio concluído!":"Continue treinando!";$("result-stars").textContent="★".repeat(stars)+"☆".repeat(3-stars);$("result-detail").textContent=goals+"/5 gols · "+score+" XP"+(goals===5?" · bônus perfeito +500 XP":"");$("result-next").textContent=mode==="daily"?"Recorde de hoje: "+data.daily[day()]+" XP":stars?(index===L.length-1?"Jornada concluída!":"Próxima fase desbloqueada."):"Marque "+level.need+" gols para avançar.";map();ui();
}
function resolve(f){flight=null;let add=f.s.points;if(f.s.result==="gol"){goals++;streak++;if(streak%3===0)add+=300;}else streak=0;score+=add;data.best=Math.max(data.best,score);save();feedback=words[f.s.result];$("message").textContent=feedback+(add?" +"+add+" XP":"");if(shots===0)finish();else ui();}
function launch(input){if(flight||ended||shots===0)return;drag=null;feedback="";let s=E.shot(input,level,keeper);shots--;flight={s:s,start:performance.now(),duration:650+(1-s.power)*420,k:keeper};$("message").textContent="Lukinhas na cobrança de esquerda...";ui();}
function pos(e){let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,t:performance.now()};}
c.addEventListener("pointerdown",e=>{if(flight||ended||drag)return;let q=pos(e);if(Math.hypot(q.x-210,q.y-BY)>44)return;drag={start:q,points:[q],end:q};feedback="";c.setPointerCapture(e.pointerId);e.preventDefault();});
c.addEventListener("pointermove",e=>{if(drag){let q=pos(e);drag.end=q;if(drag.points.length<100)drag.points.push(q);}});
c.addEventListener("pointercancel",()=>{drag=null;});
c.addEventListener("lostpointercapture",()=>{drag=null;});
c.addEventListener("pointerup",e=>{
 if(!drag)return;let q=pos(e),d=drag;drag=null;let dx=q.x-210,dy=BY-q.y,dist=Math.hypot(dx,dy);
 if(dy<28||dist<40){$("message").textContent="Arraste para cima a partir da bola.";return;}
 let tx=q.x,ty=q.y;if(q.y>205){tx=210+dx*252/Math.max(30,dy);ty=145;}
 let mid=d.points[Math.floor(d.points.length/2)]||d.start,progress=E.clamp((BY-mid.y)/dy,0,1),bend=E.clamp((mid.x-(210+dx*progress))/52,-1,1),power=E.clamp(.47+dist/650+Math.min(.18,dist/Math.max(80,q.t-d.start.t)*.11),.3,1);
 launch({x:(tx-210)/19.7,z:(GY-ty)/19.6,power:power,bend:bend});
});
$("shoot").onclick=()=>launch({x:Number($("aim").value),z:Number($("height").value),power:Number($("power").value),bend:Number($("curve").value)});
for(const id of ["aim","height","power","curve"]){const a=$(id),out=$(id+"-value");const update=()=>{out.textContent=id==="power"?Math.round(Number(a.value)*100)+"%":Number(a.value).toFixed(1).replace(".",",");};a.addEventListener("input",update);update();}
$("retry").onclick=()=>start(index,mode);$("daily").onclick=()=>start(index,"daily",true);$("next").onclick=()=>start(index+1,"career",true);$("replay").onclick=()=>start(index,mode,true);
$("share").onclick=async()=>{const text="Fiz "+Math.max(data.best,score)+" XP no Bata Falta com Lukinhas10! Consegue superar?",url="https://www.lucasazambuja.com.br/game/";try{if(navigator.share)await navigator.share({title:"Bata Falta com Lukinhas10",text:text,url:url});else if(navigator.clipboard){await navigator.clipboard.writeText(text+" "+url);$("message").textContent="Desafio copiado!";}else $("message").textContent=text+" "+url;}catch(e){if(e.name!=="AbortError")$("message").textContent=text+" "+url;}};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();install=e;$("install").textContent="Instalar game";});
$("install").onclick=async()=>{if(install){await install.prompt();install=null;}else $("install-note").hidden=!$("install-note").hidden;};
function line(x,y,X,Y,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.lineCap="round";g.stroke();}
function oval(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function poly(a,col){g.fillStyle=col;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
function player(x,y,s,shirt,kind,kick=0){
 g.save();g.translate(x,y);g.scale(s,s);const hero=kind==="hero",skin="#d6aa87",swing=hero?Math.sin(Math.PI*Math.min(1,kick))*24:0;
 oval(0,0,21,6,"#0005");line(-8,-26,-9,-5-swing,"#15202d",10);line(8,-26,11,-4,"#15202d",10);line(-9,-5-swing,-17,-swing,"#eef4ff",6);line(11,-4,16,0,"#eef4ff",6);line(-16,-51,-22,-31,skin,8);line(16,-51,22,-32,skin,8);poly([[-17,-60],[17,-60],[13,-23],[-13,-23]],shirt);
 if(hero){if(level.futsal){line(-15,-57,-10,-26,"#cfaa55",3);line(15,-57,10,-26,"#cfaa55",3);}else{poly([[-12,-58],[-5,-58],[-5,-24],[-12,-24]],"#162c44");poly([[5,-58],[12,-58],[12,-24],[5,-24]],"#162c44");}g.fillStyle="#fff";g.font="900 15px system-ui";g.textAlign="center";g.fillText("10",0,-33);g.font="700 6px system-ui";g.fillText("LUKINHAS",0,-50);}
 else if(kind==="keeper"){rect(-25,-35,9,9,"#fff");rect(16,-35,9,9,"#fff");}
 oval(0,-72,14,15,skin);oval(-13,-72,2.6,4,skin);oval(13,-72,2.6,4,skin);
 if(hero){poly([[-14,-72],[-13,-83],[-4,-88],[7,-87],[14,-80],[13,-69],[7,-76],[2,-70],[-3,-77],[-8,-71]],"#463427");line(-7,-82,7,-79,"#725139",1.4);}
 else{oval(0,-82,13,7,"#382e2a");oval(-5,-72,1.6,1.5,"#2c2725");oval(5,-72,1.6,1.5,"#2c2725");}
 g.restore();
}
function ball(x,y,r){oval(x+2,y+3,r+1,r*.65,"#0004");oval(x,y,r,r,"#fff");const a=[];for(let i=0;i<5;i++){let t=i*Math.PI*2/5-1.57;a.push([x+Math.cos(t)*r*.43,y+Math.sin(t)*r*.43]);}poly(a,"#26323e");for(let i=0;i<5;i++){let t=i*Math.PI*2/5;oval(x+Math.cos(t)*r*.78,y+Math.sin(t)*r*.78,r*.17,r*.17,"#26323e");}}
function project(x,z,t){return{x:210+x*(32-12.3*t),y:BY+(GY-BY)*t-z*(32-12.4*t)};}
function draw(now){
 g.clearRect(0,0,W,H);let sky=g.createLinearGradient(0,0,0,150);sky.addColorStop(0,"#081422");sky.addColorStop(1,"#263f55");rect(0,0,W,184,sky);
 for(let j=0;j<4;j++){rect(0,12+j*16,W,13,j%2?"#132b40":"#1b334a");for(let i=0;i<52;i++)rect(i*8+2,15+j*16,3,3,(i*7+j*3)%5===0?"#81b6cf":"#35556b");}
 rect(8,68,404,11,"#111b2b");g.fillStyle="#e2f3fa";g.font="800 8px system-ui";g.textAlign="center";g.fillText("LUKINHAS10 • FREE KICK CHALLENGE",210,76);
 let turf=g.createLinearGradient(0,180,0,490);turf.addColorStop(0,level.futsal?"#274b79":"#286a49");turf.addColorStop(1,level.futsal?"#12365b":"#17492f");rect(0,180,W,310,turf);for(let j=0;j<6;j++)rect(0,181+j*52,W,52,j%2?"#ffffff05":"#0000000c");
 poly([[57,181],[363,181],[420,322],[0,322]],"#ffffff08");line(57,181,0,322,"#d1e8df99",1.5);line(363,181,420,322,"#d1e8df99",1.5);line(0,322,420,322,"#d1e8df99",1.5);line(112,181,86,235,"#d1e8df99",1.2);line(308,181,334,235,"#d1e8df99",1.2);line(86,235,334,235,"#d1e8df99",1.2);
 rect(78,87,264,94,"#071d278f");for(let x=78;x<342;x+=13)line(x,87,x,181,"#d1e6ec45",.8);for(let y=87;y<181;y+=12)line(78,y,342,y,"#d1e6ec45",.8);line(78,181,78,87,"#fff",5);line(78,87,342,87,"#fff",5);line(342,87,342,181,"#fff",5);g.strokeStyle="#ffe6a1";g.lineWidth=1.5;g.setLineDash([3,5]);g.strokeRect(83,91,48,34);g.strokeRect(289,91,48,34);g.setLineDash([]);
 if(!flight)keeper=level.keeper?Math.sin(now*(.0012+level.keeper*.00036))*(1+level.keeper*.3):0;
 if(level.keeper){let k=keeper;if(flight){let t=E.clamp((now-flight.start)/flight.duration,0,1);k=flight.k+E.clamp(flight.s.x-flight.k,-1-level.keeper*.22,1+level.keeper*.22)*t;}player(210+k*19.7,181,.82,"#e9b347","keeper");}
 for(let i=0;i<level.wall;i++){let q=project((i-(level.wall-1)/2)*1.24,0,.53);player(q.x,q.y,.67,level.futsal?"#e4e9ef":"#c93443","wall");}
 player(164,443,1.12,level.futsal?"#19202a":"#38a9e0","hero",flight?Math.min(1,(now-flight.start)/430):0);oval(210,425,29,12,"#ffffff14");
 if(drag){g.beginPath();g.moveTo(210,BY);drag.points.forEach(p=>g.lineTo(p.x,p.y));g.lineTo(drag.end.x,drag.end.y);g.strokeStyle="#fff9";g.lineWidth=2;g.setLineDash([7,5]);g.stroke();g.setLineDash([]);oval(drag.end.x,drag.end.y,7,7,"#ffdf83");}
 if(flight){const f=flight,t=Math.min(f.s.stop,Math.max(0,(now-f.start)/f.duration)),v=f.s.path(t),q=project(v.x,v.z,t);ball(q.x,q.y,12-6*t);if(t>=f.s.stop)resolve(f);}else ball(210,BY,12);
 if(feedback&&!flight){g.font="900 24px system-ui";g.textAlign="center";const w=g.measureText(feedback).width+36;rect(210-w/2,219,w,37,"#071321db");g.fillStyle=feedback==="GOOOL!"?"#99ffcb":"#ffe2a0";g.fillText(feedback,210,245);}
 frame=requestAnimationFrame(draw);
}
document.addEventListener("visibilitychange",()=>{cancelAnimationFrame(frame);if(!document.hidden)frame=requestAnimationFrame(draw);});
start(0,"career");frame=requestAnimationFrame(draw);
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{});
})();