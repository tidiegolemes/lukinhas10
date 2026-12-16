(()=>{
"use strict";
const L=window.LK_LEVELS,E=window.LK_ENGINE,$=id=>document.getElementById(id),c=$("field"),g=c.getContext("2d"),W=420,H=490,BY=423,GY=181,KEY="lukinhas10-game-v1";
const PLAYERS_KEY="lukinhas10-players-v1",ACTIVE_KEY="lukinhas10-active-player";let players={},activePlayer="";
function fresh(){return {records:{},best:0,daily:{}}}
try{let v=JSON.parse(localStorage.getItem(PLAYERS_KEY)||"{}");if(v&&typeof v==="object"&&!Array.isArray(v))players=v;activePlayer=localStorage.getItem(ACTIVE_KEY)||"";if(!Object.prototype.hasOwnProperty.call(players,activePlayer))activePlayer="";}catch(e){}
let data=fresh();
try{const old=JSON.parse(localStorage.getItem(KEY)||"null");if(old&&old.records)data={records:old.records,best:Number(old.best)||0,daily:old.daily||{},avatar:old.avatar};}catch(e){}
if(activePlayer&&players[activePlayer]?.progress)data=players[activePlayer].progress;
function save(){try{if(activePlayer&&players[activePlayer]){players[activePlayer].progress=data;localStorage.setItem(PLAYERS_KEY,JSON.stringify(players));}else localStorage.setItem(KEY,JSON.stringify(data));localStorage.setItem(ACTIVE_KEY,activePlayer);}catch(e){$("storage-note").textContent="Seu navegador não permitiu salvar a evolução.";}}
function validAlias(value){const v=value.trim().replace(/\s+/g," ");return /^[\p{L}\p{N}_ -]{2,18}$/u.test(v)&&!/(?:\d[ -]?){7,}/.test(v)?v:""}
function refreshPlayers(){const root=$("player-select");root.replaceChildren();const guest=document.createElement("option");guest.value="";guest.textContent="Visitante";root.append(guest);for(const [id,p] of Object.entries(players)){const o=document.createElement("option");o.value=id;o.textContent=p.name;root.append(o)}root.value=activePlayer;$("player-name").value=activePlayer?players[activePlayer].name:"";}
function switchPlayer(id){if(id&&!Object.prototype.hasOwnProperty.call(players,id))return;save();activePlayer=id;data=fresh();try{if(id)data=players[id].progress||fresh();else{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&v.records)data=v}}catch(e){}sessionStarted=false;start(0,"career");save();refreshPlayers();show("home");}
function ranking(){const root=$("ranking-list");root.replaceChildren();const rows=Object.values(players).map(p=>({name:p.name,best:Number(p.progress?.best)||0,xp:Object.values(p.progress?.records||{}).reduce((a,r)=>a+(Number(r.score)||0),0)})).sort((a,b)=>b.xp-a.xp||b.best-a.best||a.name.localeCompare(b.name));if(!rows.length){const msg=document.createElement("p");msg.className="note";msg.textContent="Cadastre seu apelido para entrar no ranking.";root.append(msg);return}rows.forEach((p,i)=>{const row=document.createElement("div"),rank=document.createElement("b"),name=document.createElement("span"),xp=document.createElement("strong");row.className="rank-row";rank.textContent=["🥇","🥈","🥉"][i]||String(i+1);name.textContent=p.name;xp.textContent=p.xp+" XP";row.append(rank,name,xp);root.append(row)})}
$("player-form").addEventListener("submit",e=>{e.preventDefault();const name=validAlias($("player-name").value);if(!name){$("player-status").textContent="Escolha um apelido de 2 a 18 letras ou números.";return}const existing=Object.keys(players).find(id=>players[id].name.toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR"));if(existing){switchPlayer(existing);$("player-status").textContent="Perfil selecionado!";return}const id="p-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));const first=Object.keys(players).length===0&&!activePlayer;const legacy=first?data:fresh();save();if(first){try{localStorage.removeItem(KEY)}catch(e){}}players[id]={name,progress:legacy};activePlayer=id;data=legacy;sessionStarted=false;start(0,"career");save();refreshPlayers();$("player-status").textContent="✓ Perfil salvo neste dispositivo.";show("home");});
$("player-select").addEventListener("change",e=>switchPlayer(e.target.value));
function day(){let d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function dailyStats(history,today){
 const dates=Object.keys(history||{}).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today).sort();
 const offset=d=>Date.parse(d+"T00:00:00Z")/86400000;
 let best=0,run=0,prev=-Infinity;
 for(const d of dates){const n=offset(d);run=n===prev+1?run+1:1;best=Math.max(best,run);prev=n;}
 const weekStart=offset(today)-((new Date(today+"T00:00:00Z").getUTCDay()+6)%7);
 return {days:dates.length,best,week:dates.filter(d=>offset(d)>=weekStart).length,today:dates.includes(today),month:Math.max(0,...dates.filter(d=>d.slice(0,7)===today.slice(0,7)).map(d=>Number(history[d])||0))};
}
function mergeDaily(history,date,score){return {...(history||{}),[date]:Math.max(Number(history?.[date])||0,score)}}
let sessionDay="",metricsStarted=false;
function metric(event,params){try{return window.LK_METRICS?.(event,params)===true}catch(e){return false}}
function roundMetrics(){return {game_mode:mode,level_number:mode==="career"?index+1:0};}

const AVATARS=[["ball","⚽","Camisa 10"],["boot","👟","Canhota"],["star","⭐","Estrela"],["bolt","⚡","Velocidade"],["shield","🛡️","Defensor"],["crown","👑","Campeão"]];
function avatar(){return AVATARS.find(a=>a[0]===data.avatar)||AVATARS[0]}
function renderAvatar(){
 const current=avatar();$("avatar-current").textContent=current[1]+" "+current[2];$("stage-avatar").textContent=current[1];
 document.querySelectorAll("[data-avatar]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.avatar===current[0])));
}
function localStats(){
 const all=Object.values(players).map(p=>p.progress||fresh()),records=all.flatMap(p=>Object.values(p.records||{})),daily=all.reduce((n,p)=>n+Object.keys(p.daily||{}).length,0);
 $("local-profiles").textContent=String(all.length);$("local-phases").textContent=String(records.filter(r=>r.stars>0).length);$("local-days").textContent=String(daily);
}
function renderAlbum(){
 const cards=[["Estadual LSRDF","Futsal Sub-8 • 2026","../lucas-lsrdf-2026-trofeu.jpg","#estadual-lsrdf-2026",5],["Sul-Brasileiro BG26","Grêmio Sub-8 • 2026","../lucas-bg26.webp","#sul-brasileiro-bg26",4],["Copa IMX","Futsal Sub-8 • 2026","../lucas-copa-imx-futsal-sub8-2026-hd.jpg","#copa-imx-futsal-2026",6]];
 const root=$("album-list");root.replaceChildren();
 for(const [title,sub,src,anchor,phase] of cards){const link=document.createElement("a"),img=document.createElement("img"),name=document.createElement("strong"),desc=document.createElement("small"),tag=document.createElement("span");link.className="album-card";link.href="../"+anchor;img.src=src;img.alt=title+" de Lucas Azambuja";img.loading="lazy";img.width=160;img.height=105;name.textContent=title;desc.textContent=sub;tag.textContent=data.records[phase]?.stars?"🏅 Fase conquistada":"⚽ Conheça a história";link.append(img,name,desc,tag);root.append(link);}
}

function renderRewards(){
 const today=day(),stats=dailyStats(data.daily,today),records=Object.values(data.records||{}),stars=records.reduce((a,r)=>a+(Number(r.stars)||0),0),passed=records.filter(r=>r.stars>0).length;
 $("daily").textContent=stats.today?"✓ DESAFIO DO DIA • JOGAR DE NOVO":"⚡ DESAFIO DO DIA";
 $("training-days").textContent=stats.week+"/7";
 $("training-best").textContent=stats.best+" "+(stats.best===1?"dia":"dias");
 $("training-bar").value=stats.week;
 const trophies=[["⚽","Primeiro gol","Conclua uma fase",passed>=1],["⭐","Colecionador","Ganhe 12 estrelas",stars>=12],["🎯","Craque do treino","Conclua 6 fases",passed>=6],["🏅","Treino de campeão","Complete 3 desafios em dias diferentes",stats.days>=3],["🏆","Jornada original","Conclua as 24 fases originais",Array.from({length:24},(_,i)=>data.records[i]).every(r=>r?.stars>0)],["👑","Lenda das estrelas","Ganhe 72 estrelas nas fases originais",Array.from({length:24},(_,i)=>Number(data.records[i]?.stars)||0).reduce((a,b)=>a+b,0)>=72],["🥇","Academia do 10","Conclua as primeiras 30 fases",Array.from({length:30},(_,i)=>data.records[i]).every(r=>r?.stars>0)],["🌟","Camisa 10 lendário","Conclua todas as 36 fases",passed>=L.length]];
 $("trophy-count").textContent=trophies.filter(t=>t[3]).length+"/"+trophies.length;
 const root=$("trophy-list");root.replaceChildren();
 for(const [emoji,title,desc,won] of trophies){const card=document.createElement("div"),icon=document.createElement("span"),name=document.createElement("strong"),label=document.createElement("small");card.className="trophy-item"+(won?" earned":"");icon.textContent=won?emoji:"🔒";name.textContent=title;label.textContent=won?"Conquistado!":desc;card.append(icon,name,label);root.append(card);}
}
function monthlyLocal(){
 const today=day(),root=$("monthly-list");
 root.replaceChildren();
 const rows=Object.values(players).filter(p=>Object.keys(p.progress?.daily||{}).some(d=>d.slice(0,7)===today.slice(0,7)&&d<=today)).map(p=>({name:p.name,xp:dailyStats(p.progress?.daily,today).month})).sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name));
 if(!rows.length){const msg=document.createElement("p");msg.className="note";msg.textContent="Complete um desafio diário com um apelido salvo para aparecer aqui.";root.append(msg);}
 rows.forEach((p,i)=>{const row=document.createElement("div"),rank=document.createElement("b"),name=document.createElement("span"),xp=document.createElement("strong");row.className="rank-row";rank.textContent=String(i+1);name.textContent=p.name;xp.textContent=p.xp+" XP";row.append(rank,name,xp);root.append(row);});
}

let index=0,mode="career",level=L[0],score=0,goals=0,shots=5,streak=0,drag=null,flight=null,ended=false,keeper=0,feedback="",install=null,frame=0;
let duelSeed=0,duelTarget=null,duelInputs=[],onlineRound=null,onlineBusy=false,sessionStarted=false,screen="home",soundOn=false,audio=null,burstTimer=null,feedbackAt=0;
try{soundOn=localStorage.getItem("lukinhas10-sound")==="on"}catch(e){}
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const D=window.LK_DUEL,online=window.LK_ONLINE;const invite=D.parse(location.hash);if(invite){$("duel-invite").hidden=false;$("duel-target").textContent=invite.target+" XP";}
const words={gol:"GOOOL!",fora:"FORA!",barreira:"NA BARREIRA!",defesa:"DEFENDEU!",trave:"NA TRAVE!",fraco:"CHUTE FRACO"};
function totals(){
 const xp=Object.values(data.records).reduce((a,b)=>a+(Number(b.score)||0),0),stars=Object.values(data.records).reduce((a,b)=>a+(Number(b.stars)||0),0);
 $("home-record").textContent=Math.max(score,data.best);$("home-stars").textContent=stars+"/"+(L.length*3);$("home-xp").textContent=xp;$("record-big").textContent=Math.max(score,data.best)+" XP";$("record-day").textContent="Desafio de hoje: "+(data.daily[day()]||0)+" XP";
}
function recordList(){const root=$("record-list");root.replaceChildren();L.forEach((l,i)=>{const row=document.createElement("div"),a=document.createElement("span"),b=document.createElement("strong");row.className="record-row";a.textContent=l.title;b.textContent=(data.records[i]?.score||0)+" XP";row.append(a,b);root.append(row)})}
function show(name){
 if(!["home","play","journey","result","record"].includes(name))return;
 if(name==="record"&&screen!=="record")metric("ranking_view");
 screen=name;
 for(const key of ["home","play","journey","result","record"]){$("screen-"+key).hidden=key!==name;}
 document.querySelectorAll(".app-nav button").forEach(b=>{const on=b.dataset.screen===(name==="result"?"play":name);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 totals();if(name==="home"||name==="journey"){renderRewards();renderAvatar()}if(name==="record"){recordList();ranking();monthlyLocal();localStats()}if(name==="journey"){map();renderAlbum()}
 window.scrollTo({top:0,behavior:"auto"});
}
function resume(){if(sessionStarted&&!ended){show("play");return}let i=L.findIndex((l,j)=>E.unlocked(data.records,j)&&!data.records[j]?.stars);if(i<0)i=L.length-1;start(i,"career",true)}
function audioReady(){if(!soundOn)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume().catch(()=>{})}catch(e){}}
function playSound(win){if(!soundOn||!audio)return;try{const t=audio.currentTime;const notes=win?[440,554,659,880]:[180,135];notes.forEach((f,i)=>{let o=audio.createOscillator(),v=audio.createGain();o.type=win?"sine":"triangle";o.frequency.value=f;v.gain.setValueAtTime(0,t+i*.075);v.gain.linearRampToValueAtTime(.045,t+i*.075+.018);v.gain.exponentialRampToValueAtTime(.001,t+i*.075+.16);o.connect(v);v.connect(audio.destination);o.start(t+i*.075);o.stop(t+i*.075+.17)})}catch(e){}}
function celebrate(win){
 $("field-wrap").classList.toggle("goal-flash",win);clearTimeout(burstTimer);
 const burst=$("burst");burst.replaceChildren();
 if(win&&!reduceMotion){for(let i=0;i<15;i++){const item=document.createElement("i");item.style.setProperty("--dx",Math.round(Math.cos(i*2.4)*150)+"px");item.style.setProperty("--dy",Math.round(Math.sin(i*2.4)*115)+"px");item.style.setProperty("--rot",i*77+"deg");item.style.background=["#65dcff","#ffd164","#78f3b5"][i%3];burst.append(item)}}
 burstTimer=setTimeout(()=>{$("field-wrap").classList.remove("goal-flash");burst.replaceChildren()},800);
 playSound(win);
}
function map(){
 const root=$("levels");root.replaceChildren();
 L.forEach((l,i)=>{
  if(i%6===0){const heading=document.createElement("h3");heading.className="chapter-title";heading.textContent=["1 · Primeiros passos","2 · A evolução","3 · Canhota de ouro","4 · A grande decisão","5 · Academia do 10","6 · Lenda da canhota"][i/6];root.append(heading)}
  const open=E.unlocked(data.records,i),r=data.records[i],b=document.createElement("button"),num=document.createElement("b"),copy=document.createElement("span"),title=document.createElement("strong"),sub=document.createElement("small"),star=document.createElement("span");
  b.type="button";b.className="level"+(mode==="career"&&i===index?" selected":"");b.disabled=!open;
  num.textContent=open?(r?.stars?"🏆":i===0?"⚽":i===1?"🎯":i===L.length-1?"👑":"🏟"):"🔒";b.setAttribute("aria-label",(i+1)+". "+l.title+(open?"":" — bloqueada"));title.textContent=l.title;sub.textContent=l.sub+" · "+(l.need<=2?"Iniciante":l.need===3?"Intermediário":l.need===4?"Avançado":"Lendário");copy.className="level-copy";copy.append(title,sub);
  star.className="stars";let n=r?r.stars:0;star.textContent=open?"★".repeat(n)+"☆".repeat(3-n):"—";b.append(num,copy,star);b.onclick=()=>start(i,"career",true);root.append(b);
 });
}
function ui(){
 $("score").textContent=score;$("goals").textContent=goals;$("goals-label").textContent=level.skill?"🎯 ACERTOS":"⚽ GOLS";$("shots").textContent=shots;$("record").textContent=Math.max(score,data.best);$("xp").textContent=Object.values(data.records).reduce((a,b)=>a+(Number(b.score)||0),0);
 renderAvatar();$("stage").textContent=level.title;$("stage-sub").textContent=level.sub;$("target").textContent="Meta: "+level.need+"/5 "+(level.skill?({left:"no ângulo esquerdo",right:"no ângulo direito",corner:"no ângulo",curve:"com efeito"}[level.skill]):"gols");$("progress").style.width=(5-shots)*20+"%";
 $("shoot").disabled=!!flight||ended;$("retry").disabled=!!flight;$("result").hidden=!ended;$("duel-result").hidden=!(ended&&mode==="duel");$("retry").disabled=!!flight||mode==="online";$("next").hidden=!(ended&&mode==="career"&&index<L.length-1&&E.unlocked(data.records,index+1));$("record-link").href="../"+level.anchor;$("daily").setAttribute("aria-pressed",String(mode==="daily"));$("shot-dots").textContent="●".repeat(shots)+"○".repeat(5-shots);$("gesture-tip").hidden=shots!==5||!!drag||!!flight||ended;totals();
}
function start(i,m,scroll=false){
 if(m==="career"&&!E.unlocked(data.records,i))return;
 index=i;mode=m;sessionDay=day();level=L[i];if(m==="duel"||m==="online"){level=D.level(duelSeed);if(m==="online"){level.title="Rodada oficial";level.sub="Ranking geral • 5 cobranças";}duelInputs=[];}
 if(m==="daily"){let n=Number(sessionDay.replace(/-/g,""));level={...L[n%24],title:"Desafio do dia",sub:"5 cobranças • recorde diário",need:3,wall:2+n%3,keeper:2+n%4,skill:undefined};}else if(m==="precision"){level={...L[0],title:"Desafio de precisão",sub:"Acerte o ângulo",wall:4,keeper:4,need:3,skill:"corner"};}else if(m==="curve"){level={...L[0],title:"Desafio de efeito",sub:"Desenhe uma curva",wall:4,keeper:4,need:3,skill:"curve"};}
 score=0;goals=0;shots=5;streak=0;drag=null;flight=null;ended=false;feedback="";$("message").textContent="Arraste da bola até um ponto do gol e solte.";map();ui();if(scroll){sessionStarted=true;show("play");}
}
function finish(){
 ended=true;if(goals===5)score+=500;data.best=Math.max(data.best,score);let stars=E.stars(goals,level.need);
 const resultMetrics={...roundMetrics(),score:score,goals:goals,stars:stars,success:stars>0?1:0};
 metric("game_over",resultMetrics);if(mode==="career"&&stars>0)metric("level_complete",resultMetrics);if(mode==="daily"&&stars>0)metric("daily_challenge_complete",resultMetrics);
 if(mode==="career")data.records=E.finish(data.records,index,score,goals);else if(mode==="daily")data.daily=mergeDaily(data.daily,sessionDay||day(),score);
 save();$("result-title").textContent=stars?"Desafio concluído!":"Continue treinando!";$("result-stars").textContent="★".repeat(stars)+"☆".repeat(3-stars);$("result-detail").textContent=goals+"/5 "+(level.skill?"acertos":"gols")+" · "+score+" XP"+(goals===5?" · bônus perfeito +500 XP":"");$("result-next").textContent=mode==="daily"?"Recorde do desafio: "+data.daily[sessionDay||day()]+" XP":mode!=="career"?(stars?"Meta atingida!":"Tente atingir a meta de "+level.need+" acertos."):stars?(index===L.length-1?"Jornada concluída!":"Próxima fase desbloqueada."):"Faça "+level.need+" "+(level.skill?"acertos":"gols")+" para avançar.";if(mode==="duel"){const target=duelTarget;$("duel-outcome").textContent=target===null?"Seu desafio está pronto!":score>target?"Você superou o desafio!":score===target?"Empate!":"Seu amigo ainda está na frente";$("duel-score").textContent=score+" XP"+(target===null?"":" · Meta "+target+" XP");$("duel-link").href=D.link(duelSeed,score);$("duel-whatsapp").href="https://wa.me/?text="+encodeURIComponent("Fiz "+score+" XP no Duelo Lukinhas10. Consegue superar nas mesmas cinco cobranças? "+D.link(duelSeed,score));$("result-next").textContent="Compartilhe as mesmas 5 cobranças.";}if(mode==="online"){const round=onlineRound;onlineRound=null;$("result-next").textContent="Validando pontuação…";if(round)submitOnline(round,duelInputs.slice(),score);}map();ui();if(screen==="play")show("result");
}
function resolve(f){flight=null;let add=f.s.points;if(f.s.result==="gol"&&f.s.qualifies){goals++;streak++;if(streak%3===0)add+=300;}else streak=0;score+=add;data.best=Math.max(data.best,score);save();feedback=f.s.result==="gol"&&!f.s.qualifies?"GOL! FORA DA META":words[f.s.result];feedbackAt=performance.now();celebrate(f.s.result==="gol");$("message").textContent=feedback+(add?" +"+add+" XP":"");if(shots===0)finish();else ui();}
function launch(input){if(flight||ended||shots===0)return;if(shots===5){if(!metricsStarted)metricsStarted=metric("game_start",roundMetrics());metric("level_start",roundMetrics());}drag=null;feedback="";audioReady();if(mode==="duel"||mode==="online"){input=D.normalize(input);keeper=D.keeper(duelSeed,5-shots);duelInputs.push(input);}let s=E.shot(input,level,keeper);shots--;flight={s:s,start:performance.now(),duration:650+(1-s.power)*420,k:keeper};$("message").textContent="Lukinhas na cobrança de esquerda...";ui();}
function pos(e){let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,t:performance.now()};}
c.addEventListener("pointerdown",e=>{if(flight||ended||drag)return;let q=pos(e);if(Math.hypot(q.x-210,q.y-BY)>44)return;drag={start:q,points:[q],end:q};feedback="";$("gesture-tip").hidden=true;c.setPointerCapture(e.pointerId);e.preventDefault();});
c.addEventListener("pointermove",e=>{if(drag){let q=pos(e);drag.end=q;if(drag.points.length<100)drag.points.push(q);}});
c.addEventListener("pointercancel",()=>{drag=null;});
c.addEventListener("lostpointercapture",()=>{drag=null;});
c.addEventListener("pointerup",e=>{
 if(!drag)return;let q=pos(e),d=drag;drag=null;let dx=q.x-210,dy=BY-q.y,dist=Math.hypot(dx,dy);
 if(dy<28||dist<40){$("message").textContent="Deslize para cima.";ui();return;}
 let tx=q.x,ty=q.y;if(q.y>205){tx=210+dx*252/Math.max(30,dy);ty=145;}
 let mid=d.points[Math.floor(d.points.length/2)]||d.start,progress=E.clamp((BY-mid.y)/dy,0,1),bend=E.clamp((mid.x-(210+dx*progress))/52,-1,1),power=E.clamp(.47+dist/650+Math.min(.18,dist/Math.max(80,q.t-d.start.t)*.11),.3,1);
 launch({x:(tx-210)/19.7,z:(GY-ty)/19.6,power:power,bend:bend});
});
$("shoot").onclick=()=>launch({x:Number($("aim").value),z:Number($("height").value),power:Number($("power").value),bend:Number($("curve").value)});
for(const id of ["aim","height","power","curve"]){const a=$(id),out=$(id+"-value");const update=()=>{out.textContent=id==="power"?Math.round(Number(a.value)*100)+"%":Number(a.value).toFixed(1).replace(".",",");};a.addEventListener("input",update);update();}
$("retry").onclick=()=>{if(mode!=="online"){metric("game_replay",roundMetrics());start(index,mode);}};$("daily").onclick=()=>start(index,"daily",true);$("precision").onclick=()=>start(index,"precision",true);$("curve-challenge").onclick=()=>start(index,"curve",true);$("next").onclick=()=>start(index+1,"career",true);$("replay").onclick=()=>{metric("game_replay",roundMetrics());if(mode==="online")beginOnline();else start(index,mode,true);};
$("share").onclick=async()=>{const text="Fiz "+Math.max(data.best,score)+" XP no Bata Falta com Lukinhas10! Consegue superar?",url="https://www.lucasazambuja.com.br/game/";try{if(navigator.share)await navigator.share({title:"Bata Falta com Lukinhas10",text:text,url:url});else if(navigator.clipboard){await navigator.clipboard.writeText(text+" "+url);$("share-status").textContent="✓ Desafio copiado!";}else $("share-status").textContent=text+" "+url;}catch(e){if(e.name!=="AbortError")$("share-status").textContent=text+" "+url;}};
function beginDuel(seed,target){duelSeed=seed;duelTarget=target;onlineRound=null;start(0,"duel",true)}
$("duel-start").onclick=()=>{let seed=1+Math.floor(Math.random()*2147483646);if(globalThis.crypto?.getRandomValues)seed=1+(crypto.getRandomValues(new Uint32Array(1))[0]%2147483646);beginDuel(seed,null)};
$("duel-accept").onclick=()=>{if(invite)beginDuel(invite.seed,invite.target)};
$("duel-share").onclick=async()=>{const url=D.link(duelSeed,score),text="Fiz "+score+" XP no Duelo Lukinhas10. Consegue superar nas mesmas cinco cobranças?";try{if(navigator.share)await navigator.share({title:"Duelo Lukinhas10",text,url});else if(navigator.clipboard){await navigator.clipboard.writeText(text+" "+url);$("share-status").textContent="✓ Link copiado!"}else $("share-status").textContent=url}catch(e){if(e.name!=="AbortError")$("share-status").textContent=url}};
let listRequest=0,submission=0;
$("rank-consent").onchange=()=>{listRequest++;$("online-list").replaceChildren();$("online-status").textContent=$("rank-consent").checked?"Escolha um período ou inicie uma rodada.":"Participação online desativada neste momento."};
async function loadOnline(period){if(!online?.ready)return;if(!$("rank-consent").checked){$("online-status").textContent="Confirme a autorização para consultar o ranking online.";return;}const request=++listRequest;$("online-list").replaceChildren();$("online-status").textContent="Consultando…";try{const rows=await online.list(period);if(request!==listRequest)return;$("online-status").textContent=({day:"Hoje",week:"Semana",month:"Mês",all:"Geral"})[period]+" · até 50 melhores rodadas";const root=$("online-list");root.replaceChildren();rows.forEach((p,i)=>{let row=document.createElement("div"),rank=document.createElement("b"),name=document.createElement("span"),xp=document.createElement("strong");row.className="rank-row";rank.textContent=String(i+1);name.textContent=p.alias+(p.mine?" (você)":"");xp.textContent=p.score+" XP";row.append(rank,name,xp);root.append(row)});if(!rows.length){let e=document.createElement("p");e.className="note";e.textContent="Ainda não há rodadas registradas.";root.append(e)}}catch(e){if(request!==listRequest)return;$("online-status").textContent="Ranking indisponível. Tente novamente mais tarde."}}
async function beginOnline(){if(onlineBusy||!online?.ready)return;if(!$("rank-consent").checked){$("online-status").textContent="A participação online requer autorização do adulto ou responsável.";return}onlineBusy=true;try{const round=await online.begin();if(!$("rank-consent").checked)return;submission++;onlineRound=round;duelSeed=round.seed;duelTarget=null;start(0,"online",true)}catch(e){$("online-status").textContent="Não foi possível iniciar a rodada oficial.";show("record")}finally{onlineBusy=false}}
async function submitOnline(round,inputs,expected){const current=++submission;try{const result=await online.finish(round.id,inputs);if(current===submission&&mode==="online"&&ended&&onlineRound===null)$("result-next").textContent=result.score===expected?"✓ "+result.alias+" · "+result.score+" XP validados. Vale a melhor rodada.":"Pontuação oficial: "+result.score+" XP";}catch(e){if(current===submission&&mode==="online"&&ended&&onlineRound===null)$("result-next").textContent="Não foi possível registrar a rodada online. Seu recorde local foi salvo."}}
$("rank-start").onclick=beginOnline;$("rank-erase").onclick=async()=>{if(onlineBusy||!online?.ready||!confirm("Excluir sua participação e pontuações online?"))return;onlineBusy=true;listRequest++;submission++;onlineRound=null;try{const erased=await online.erase();listRequest++;$("online-status").textContent=erased?"Participação online excluída.":"Nenhuma sessão online neste navegador. Use o navegador da rodada.";$("rank-consent").checked=false;$("online-list").replaceChildren()}catch(e){$("online-status").textContent="Não foi possível excluir. Tente novamente."}finally{onlineBusy=false}};
document.querySelectorAll("[data-period]").forEach(b=>b.onclick=()=>loadOnline(b.dataset.period));
if(online)online.init().then(ok=>{if(ok){$("online-label").textContent="Online";$("online-status").textContent="Rodadas oficiais validadas no servidor.";$("online-controls").hidden=false;$("rank-month").hidden=!online.monthly}}).catch(()=>{});
document.querySelectorAll("[data-avatar]").forEach(b=>b.onclick=()=>{if(!AVATARS.some(a=>a[0]===b.dataset.avatar))return;data.avatar=b.dataset.avatar;save();renderAvatar()});
$("continue").onclick=resume;$("go-journey").onclick=()=>show("journey");$("result-journey").onclick=()=>show("journey");$("record-play").onclick=resume;$("record-share").onclick=()=>$("share").onclick();
document.querySelectorAll(".app-nav button").forEach(b=>b.onclick=()=>{if(b.dataset.screen==="play"){if(ended)show("result");else resume()}else show(b.dataset.screen)});
function soundLabel(){$("sound").textContent=soundOn?"♪":"♪̸";$("sound").setAttribute("aria-pressed",String(soundOn));$("sound").setAttribute("aria-label",soundOn?"Silenciar som":"Ativar som")}
$("sound").onclick=()=>{soundOn=!soundOn;try{localStorage.setItem("lukinhas10-sound",soundOn?"on":"off")}catch(e){}soundLabel();audioReady();if(soundOn)playSound(true)};soundLabel();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();install=e;$("install").textContent="Instalar game";});
$("install").onclick=async()=>{if(install){await install.prompt();install=null;}else $("install-note").hidden=!$("install-note").hidden;};
function line(x,y,X,Y,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.lineCap="round";g.stroke();}
function oval(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function poly(a,col){g.fillStyle=col;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
function oldPlayer(x,y,s,shirt,kind,kick=0){
 g.save();g.translate(x,y);g.scale(s,s);const hero=kind==="hero",skin="#d6aa87",swing=hero?Math.sin(Math.PI*Math.min(1,kick))*24:0;
 oval(0,0,21,6,"#0005");line(-8,-26,-9,-5-swing,"#15202d",10);line(8,-26,11,-4,"#15202d",10);line(-9,-5-swing,-17,-swing,"#eef4ff",6);line(11,-4,16,0,"#eef4ff",6);line(-16,-51,-22,-31,skin,8);line(16,-51,22,-32,skin,8);poly([[-17,-60],[17,-60],[13,-23],[-13,-23]],shirt);
 if(hero){if(level.futsal){line(-15,-57,-10,-26,"#cfaa55",3);line(15,-57,10,-26,"#cfaa55",3);}else{poly([[-12,-58],[-5,-58],[-5,-24],[-12,-24]],"#162c44");poly([[5,-58],[12,-58],[12,-24],[5,-24]],"#162c44");}g.fillStyle="#fff";g.font="900 15px system-ui";g.textAlign="center";g.fillText("10",0,-33);g.font="700 6px system-ui";g.fillText("LUKINHAS",0,-50);}
 else if(kind==="keeper"){rect(-25,-35,9,9,"#fff");rect(16,-35,9,9,"#fff");}
 oval(0,-72,14,15,skin);oval(-13,-72,2.6,4,skin);oval(13,-72,2.6,4,skin);
 if(hero){poly([[-14,-72],[-13,-83],[-4,-88],[7,-87],[14,-80],[13,-69],[7,-76],[2,-70],[-3,-77],[-8,-71]],"#463427");line(-7,-82,7,-79,"#725139",1.4);}
 else{oval(0,-82,13,7,"#382e2a");oval(-5,-72,1.6,1.5,"#2c2725");oval(5,-72,1.6,1.5,"#2c2725");}
 g.restore();
}
function player(x,y,s,shirt,kind,kick=0){
 if(kind!=="hero"){oldPlayer(x,y,s,shirt,kind,kick);return;}
 g.save();g.translate(x,y);g.scale(s,s);
 const motion=Math.sin(Math.PI*Math.min(kick,1)),skin="#d6a27f",light="#efc19b",dark="#a66f52";
 oval(0,0,26,8,"#00151a66");g.lineJoin="round";
 // Back-facing, brown hair, left-footed kicking animation.
 const leftX=-11-15*motion,leftY=-1-17*motion;
 line(-9,-27,-12,-14,"#101b2c",15);line(-12,-14,leftX,leftY,"#e7edf3",8);line(leftX,leftY,leftX-9,leftY+1,"#f8fafc",7);
 line(8,-27,10,-13,"#101b2c",15);line(10,-13,12,-1,"#e7edf3",8);line(12,-1,20,-1,"#f8fafc",7);
 line(-17,-56,-23,-38-motion*5,dark,11);line(-23,-38-motion*5,-26,-28-motion*8,skin,8);
 line(17,-56,22,-38+motion*3,dark,11);line(22,-38+motion*3,24,-29+motion*6,skin,8);
 let jersey=g.createLinearGradient(-20,-60,20,-26);jersey.addColorStop(0,level.futsal?"#161923":"#124b7d");jersey.addColorStop(.55,level.futsal?"#282d3c":"#4db9eb");jersey.addColorStop(1,level.futsal?"#10121b":"#123c63");
 poly([[-11,-64],[-22,-57],[-18,-45],[-14,-47],[-13,-26],[13,-26],[14,-47],[18,-45],[22,-57],[11,-64]],jersey);
 if(level.futsal){line(-14,-57,-10,-29,"#d7b364",4);line(14,-57,10,-29,"#d7b364",4)}else{poly([[-13,-59],[-6,-61],[-6,-28],[-12,-28]],"#142639");poly([[6,-61],[13,-59],[12,-28],[6,-28]],"#142639");line(-19,-56,-17,-48,"#fff",2);line(19,-56,17,-48,"#fff",2);}
 g.fillStyle="#fff";g.textAlign="center";g.font="800 7px system-ui";g.fillText("LUKINHAS",0,-50);g.font="950 20px system-ui";g.fillText("10",0,-30);
 rect(-6,-70,12,9,dark);oval(0,-79,17,18,skin);oval(-16,-78,3.6,5,light);oval(16,-78,3.6,5,dark);
 let hair=g.createLinearGradient(-12,-96,12,-66);hair.addColorStop(0,"#7b5135");hair.addColorStop(.45,"#493125");hair.addColorStop(1,"#261c19");poly([[-17,-80],[-17,-91],[-12,-98],[-3,-100],[7,-99],[15,-93],[18,-84],[15,-73],[10,-70],[4,-74],[-3,-70],[-9,-73],[-15,-75]],hair);
 for(let i=0;i<5;i++)line(-11+i*5,-95,-6+i*4,-83,"#a7764c55",1.7);line(-14,-86,-11,-78,"#2b201c",2);g.restore();
}
function ball(x,y,r){oval(x+2,y+3,r+1,r*.65,"#0004");oval(x,y,r,r,"#fff");const a=[];for(let i=0;i<5;i++){let t=i*Math.PI*2/5-1.57;a.push([x+Math.cos(t)*r*.43,y+Math.sin(t)*r*.43]);}poly(a,"#26323e");for(let i=0;i<5;i++){let t=i*Math.PI*2/5;oval(x+Math.cos(t)*r*.78,y+Math.sin(t)*r*.78,r*.17,r*.17,"#26323e");}}
function project(x,z,t){return{x:210+x*(32-12.3*t),y:BY+(GY-BY)*t-z*(32-12.4*t)};}
function draw(now){
 if(screen!=="play"&&!flight){frame=requestAnimationFrame(draw);return;}
 g.clearRect(0,0,W,H);let sky=g.createLinearGradient(0,0,0,150);sky.addColorStop(0,"#081422");sky.addColorStop(1,"#263f55");rect(0,0,W,184,sky);
 for(let j=0;j<4;j++){rect(0,12+j*16,W,13,j%2?"#132b40":"#1b334a");for(let i=0;i<52;i++)rect(i*8+2,15+j*16,3,3,(i*7+j*3)%5===0?"#81b6cf":"#35556b");}
 for(const side of [42,378]){const glow=g.createRadialGradient(side,16,3,side,16,75);glow.addColorStop(0,"#d9f5ff66");glow.addColorStop(1,"#d9f5ff00");rect(side-75,0,150,90,glow);rect(side-13,10,26,5,"#d6f2ff");}rect(8,68,404,11,"#111b2b");g.fillStyle="#e2f3fa";g.font="800 8px system-ui";g.textAlign="center";g.fillText("LUKINHAS10 • FREE KICK CHALLENGE",210,76);
 let turf=g.createLinearGradient(0,180,0,490);turf.addColorStop(0,level.futsal?"#274b79":"#286a49");turf.addColorStop(1,level.futsal?"#12365b":"#17492f");rect(0,180,W,310,turf);for(let j=0;j<6;j++)rect(0,181+j*52,W,52,j%2?"#ffffff05":"#0000000c");
 poly([[57,181],[363,181],[420,322],[0,322]],"#ffffff08");line(57,181,0,322,"#d1e8df99",1.5);line(363,181,420,322,"#d1e8df99",1.5);line(0,322,420,322,"#d1e8df99",1.5);line(112,181,86,235,"#d1e8df99",1.2);line(308,181,334,235,"#d1e8df99",1.2);line(86,235,334,235,"#d1e8df99",1.2);
 rect(78,87,264,94,"#071d278f");for(let x=78;x<342;x+=13)line(x,87,x,181,"#d1e6ec45",.8);for(let y=87;y<181;y+=12)line(78,y,342,y,"#d1e6ec45",.8);line(78,181,78,87,"#fff",5);line(78,87,342,87,"#fff",5);line(342,87,342,181,"#fff",5);g.strokeStyle="#ffe6a1";g.lineWidth=1.5;g.setLineDash([3,5]);if(level.skill!=="right")g.strokeRect(83,91,48,34);if(level.skill!=="left")g.strokeRect(289,91,48,34);g.setLineDash([]);
 if(!flight)keeper=(mode==="duel"||mode==="online")?D.keeper(duelSeed,Math.min(4,5-shots)):level.keeper?Math.sin(now*(.0012+level.keeper*.00036))*(1+level.keeper*.3):0;
 if(level.keeper){let k=keeper;if(flight){let t=E.clamp((now-flight.start)/flight.duration,0,1);k=flight.k+E.clamp(flight.s.x-flight.k,-1-level.keeper*.22,1+level.keeper*.22)*t;}player(210+k*19.7,181,.82,"#e9b347","keeper");}
 for(let i=0;i<level.wall;i++){let q=project((i-(level.wall-1)/2)*1.24,0,.53);player(q.x,q.y,.67,level.futsal?"#e4e9ef":"#c93443","wall");}
 player(252,447,1.15,level.futsal?"#19202a":"#38a9e0","hero",flight?Math.min(1,(now-flight.start)/430):0);oval(210,425,29,12,"#ffffff14");
 if(drag){g.beginPath();g.moveTo(210,BY);drag.points.forEach(p=>g.lineTo(p.x,p.y));g.lineTo(drag.end.x,drag.end.y);g.strokeStyle="#fff9";g.lineWidth=2;g.setLineDash([7,5]);g.stroke();g.setLineDash([]);oval(drag.end.x,drag.end.y,7,7,"#ffdf83");}
 if(flight){const f=flight,t=Math.min(f.s.stop,Math.max(0,(now-f.start)/f.duration)),v=f.s.path(t),q=project(v.x,v.z,t);ball(q.x,q.y,12-6*t);if(t>=f.s.stop)resolve(f);}else ball(210,BY,12);
 if(feedback&&!flight&&now-feedbackAt<1200){g.font="900 24px system-ui";g.textAlign="center";const w=g.measureText(feedback).width+36;rect(210-w/2,219,w,37,"#071321db");g.fillStyle=feedback==="GOOOL!"?"#99ffcb":"#ffe2a0";g.fillText(feedback,210,245);}
 frame=requestAnimationFrame(draw);
}
document.addEventListener("visibilitychange",()=>{cancelAnimationFrame(frame);if(!document.hidden)frame=requestAnimationFrame(draw);});
start(0,"career");refreshPlayers();show("home");frame=requestAnimationFrame(draw);
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{});
})();