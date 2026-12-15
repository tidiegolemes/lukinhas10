(()=>{
"use strict";
let blobUrl=null,pending=null;
const chunkSizes=[900000,900000,900000,900000,900000,900000,900000,900000,829507];
const listeners=new Set();
function progress(done){for(const f of listeners)f(done)}
async function getChunk(i){const r=await fetch("media/bg26/part-"+i+".bin");if(!r.ok)throw Error("HTTP "+r.status);const b=await r.arrayBuffer();if(b.byteLength!==chunkSizes[i])throw Error("Tamanho incorreto no fragmento "+i);return b}
function getBG26(){
 if(blobUrl)return Promise.resolve(blobUrl);
 if(pending)return pending;
 pending=(async()=>{let done=0;const parts=new Array(chunkSizes.length);for(let i=0;i<parts.length;i+=3){await Promise.all(chunkSizes.slice(i,i+3).map(async(_,j)=>{const n=i+j;parts[n]=await getChunk(n);progress(++done)}))}const blob=new Blob(parts,{type:"video/mp4"});if(blob.size!==8029507)throw Error("Vídeo incompleto");blobUrl=URL.createObjectURL(blob);return blobUrl})().finally(()=>{pending=null});return pending
}
document.querySelectorAll("[data-chunk-player]").forEach(root=>{
 const video=root.querySelector("video"),button=root.querySelector("[data-load-video]"),status=root.querySelector("[data-video-status]");
 let loading=false;
 const notify=n=>{status.textContent="Carregando vídeo… "+Math.round(n/9*100)+"%"};
 async function load(){if(loading)return;if(video.src){video.play().catch(()=>{status.textContent="Toque no player para iniciar a reprodução."});return}
 loading=true;button.disabled=true;status.textContent="Carregando vídeo…";listeners.add(notify);
 try{video.src=await getBG26();button.hidden=true;status.textContent="Vídeo pronto. Toque no player se necessário.";await video.play().catch(()=>{});if(!video.paused)status.textContent=""}
 catch(e){button.hidden=false;status.textContent="Não foi possível carregar o vídeo. Toque para tentar novamente."}
 finally{loading=false;button.disabled=false;listeners.delete(notify)}
 }
 button.addEventListener("click",load);video.addEventListener("click",()=>{if(!video.src)load()});
 video.addEventListener("error",()=>{status.textContent="Não foi possível reproduzir. Tente novamente.";video.removeAttribute("src");button.hidden=false;button.disabled=false});
});
const all=[...document.querySelectorAll("video")];all.forEach(v=>{v.addEventListener("play",()=>{all.forEach(o=>{if(o!==v&&!o.paused)o.pause()});const status=v.parentElement.querySelector("[data-video-status]");if(status)status.textContent=""});if(!v.closest("[data-chunk-player]"))v.addEventListener("error",()=>{const status=v.parentElement.querySelector("[data-video-status]");if(status)status.textContent="Não foi possível reproduzir este vídeo. Tente novamente mais tarde."})});
const track=document.getElementById("video-gallery-track");const move=direction=>{if(!track)return;const first=track.querySelector(".video-gallery-card:not([hidden])");if(!first)return;track.scrollBy({left:direction*(first.getBoundingClientRect().width+16),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
document.getElementById("video-gallery-prev")?.addEventListener("click",()=>move(-1));document.getElementById("video-gallery-next")?.addEventListener("click",()=>move(1));
async function enableNew(){try{const response=await fetch("lucas-destaque-2026.mp4",{method:"HEAD",cache:"no-store"});if(!response.ok||!/^video\/mp4(?:;|$)/i.test(response.headers.get("content-type")||"")||Number(response.headers.get("content-length"))!==6285570)return;document.querySelectorAll("[data-new-source]").forEach(video=>{video.src="lucas-destaque-2026.mp4";video.poster="lucas-destaque-2026.jpg"});document.querySelectorAll("[data-new-video]").forEach(node=>node.hidden=false);document.getElementById("video-gallery-count").textContent="4 vídeos"}catch(e){}}
enableNew();
})();