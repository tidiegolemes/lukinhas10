(()=>{
"use strict";
const sources={
 bg26:{dir:"media/bg26",sizes:[900000,900000,900000,900000,900000,900000,900000,900000,829507],total:8029507},
 destaque:{dir:"media/destaque-2026",sizes:[900000,900000,900000,900000,900000,900000,885570],total:6285570}
};
const states=Object.fromEntries(Object.keys(sources).map(key=>[key,{url:null,pending:null,listeners:new Set(),done:0}]));
async function getVideo(key){
 const spec=sources[key],state=states[key];
 if(state.url)return state.url;
 if(state.pending)return state.pending;
 state.done=0;
 state.pending=(async()=>{const parts=new Array(spec.sizes.length);for(let i=0;i<parts.length;i+=3){await Promise.all(spec.sizes.slice(i,i+3).map(async(_,j)=>{const n=i+j,r=await fetch(spec.dir+"/part-"+n+".bin");if(!r.ok)throw Error("HTTP "+r.status);const b=await r.arrayBuffer();if(b.byteLength!==spec.sizes[n])throw Error("Fragmento incompleto");parts[n]=b;state.done++;for(const notify of state.listeners)notify(state.done)}))}const blob=new Blob(parts,{type:"video/mp4"});if(blob.size!==spec.total)throw Error("Vídeo incompleto");state.url=URL.createObjectURL(blob);return state.url})().finally(()=>{state.pending=null});return state.pending;
}
document.querySelectorAll("[data-chunk-player]").forEach(root=>{
 const key=root.dataset.chunkPlayer||"bg26",spec=sources[key],state=states[key];if(!spec)return;
 const video=root.querySelector("video"),button=root.querySelector("[data-load-video]"),status=root.querySelector("[data-video-status]");
 if(!video||!button||!status)return;
 let loading=false;
 const notify=n=>{status.textContent="Carregando vídeo… "+Math.round(n/spec.sizes.length*100)+"%"};
 async function load(){if(loading)return;if(video.getAttribute("src")){video.play().catch(()=>{status.textContent="Toque no player para iniciar a reprodução."});return}
 loading=true;button.disabled=true;status.textContent="Carregando vídeo…";state.listeners.add(notify);if(state.pending)notify(state.done);
 try{video.src=await getVideo(key);button.hidden=true;status.textContent="Vídeo pronto. Toque no player se necessário.";await video.play().catch(()=>{});if(!video.paused)status.textContent=""}
 catch(e){button.hidden=false;status.textContent="Não foi possível carregar o vídeo. Toque para tentar novamente."}
 finally{loading=false;button.disabled=false;state.listeners.delete(notify)}
 }
 button.addEventListener("click",load);video.addEventListener("click",()=>{if(!video.getAttribute("src"))load()});
 video.addEventListener("error",()=>{status.textContent="Não foi possível reproduzir. Tente novamente.";video.removeAttribute("src");button.hidden=false;button.disabled=false});
});
const all=[...document.querySelectorAll("video")];all.forEach(v=>{v.addEventListener("play",()=>{all.forEach(o=>{if(o!==v&&!o.paused)o.pause()});const status=v.parentElement.querySelector("[data-video-status]");if(status)status.textContent=""});if(!v.closest("[data-chunk-player]"))v.addEventListener("error",()=>{const status=v.parentElement.querySelector("[data-video-status]");if(status)status.textContent="Não foi possível reproduzir este vídeo. Tente novamente mais tarde."})});
const track=document.getElementById("video-gallery-track");const move=direction=>{if(!track)return;const first=track.querySelector(".video-gallery-card:not([hidden])");if(!first)return;track.scrollBy({left:direction*(first.getBoundingClientRect().width+16),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
document.getElementById("video-gallery-prev")?.addEventListener("click",()=>move(-1));document.getElementById("video-gallery-next")?.addEventListener("click",()=>move(1));
})();