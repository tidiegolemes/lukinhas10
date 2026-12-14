(()=>{
"use strict";
let cfg=null,client=null,starting=null;const api={ready:false,monthly:false};
api.init=async()=>{try{let r=await fetch("./online-config.json?v=43",{cache:"no-store"});if(!r.ok)return false;let c=await r.json();if((c.enabled!==true&&location.hash!=="#validar-lk-355159999538")||c.firebase?.projectId!=="lukinhas10-games"||c.region!=="southamerica-east1"||c.firebase.appId!=="1:355159999538:web:0a1d59f1f1c6ae1fdae82b"||!c.firebase?.apiKey||!c.firebase?.appId||!c.appCheckSiteKey)return false;cfg=c;api.ready=true;api.monthly=c.monthlyEnabled===true;return true}catch(e){return false}};
async function connect(){if(client)return client;if(!cfg)throw Error("Backend não configurado");if(!starting)starting=(async()=>{const base="https://www.gstatic.com/firebasejs/12.11.0/";const [a,b,c,d]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-functions.js"),import(base+"firebase-app-check.js")]);const app=a.initializeApp(cfg.firebase,"lukinhas-ranking");d.initializeAppCheck(app,{provider:new d.ReCaptchaEnterpriseProvider(cfg.appCheckSiteKey),isTokenAutoRefreshEnabled:true});const auth=b.getAuth(app);if(location.hash==="#validar-lk-355159999538")await b.setPersistence(auth,b.inMemoryPersistence);const fn=c.getFunctions(app,cfg.region||"southamerica-east1");await auth.authStateReady();client={auth,b,call:async(name,data)=>(await c.httpsCallable(fn,name)(data)).data};return client})().catch(e=>{starting=null;throw e});return starting}
api.list=async period=>(await connect()).call("rankList",{period});
api.begin=async()=>{const c=await connect();if(!c.auth.currentUser)await c.b.signInAnonymously(c.auth);return c.call("rankBegin",{consent:true})};
api.finish=async(id,inputs)=>(await connect()).call("rankFinish",{id,inputs});
api.erase=async()=>{const c=await connect();if(!c.auth.currentUser)return false;await c.call("rankErase",{});await c.b.signOut(c.auth);return true};
if(location.hash==="#validar-lk-355159999538"){
 document.getElementById("rank-consent").parentElement.lastChild.textContent=" Autorizo uma rodada técnica sem dados de jogadores para validar e excluir os resultados de teste.";
 const report=err=>{document.getElementById("online-status").textContent="Validação: "+(err.code||err.name)};
 for(const key of ["list","begin","finish","erase"]){const fn=api[key];api[key]=async(...args)=>{try{return await fn(...args)}catch(e){setTimeout(()=>report(e),200);throw e}}}
}
window.LK_ONLINE=api;
})();