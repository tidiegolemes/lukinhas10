"use strict";
const {onCall,HttpsError}=require("firebase-functions/v2/https");
const {initializeApp}=require("firebase-admin/app");
const {getFirestore,FieldValue,FieldPath}=require("firebase-admin/firestore");
const {getAuth}=require("firebase-admin/auth");
const crypto=require("node:crypto");
const D=require("./duel.cjs"),E=require("./engine.cjs");
initializeApp();const db=getFirestore(),opts={region:"southamerica-east1",enforceAppCheck:true,maxInstances:3,timeoutSeconds:30,memory:"256MiB"};
const fail=(code,msg)=>{throw new HttpsError(code,msg)};
const uidOf=req=>{if(!req.auth?.uid||req.auth.token?.firebase?.sign_in_provider!=="anonymous")fail("unauthenticated","Participação online não autenticada");return req.auth.uid};
const PERIODS=["day","week","all","month"];
const keys=ms=>{let d=new Date(ms),day=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return ["day_"+day,"week_"+d.toISOString().slice(0,10),"all","month_"+day.slice(0,7)]};
const metricsRef=day=>db.collection("lkStatsDaily").doc(day);
const corporate=email=>typeof email==="string"&&email.toLowerCase().endsWith("@eyagencia.com.br");
const isAdmin=req=>req.auth?.token?.lkAdmin===true&&req.auth.token.email_verified===true&&corporate(req.auth.token.email)&&req.auth.token.firebase?.sign_in_provider==="google.com";
const retention=(p,now)=>p.startsWith("day_")?{expires:new Date(now+35*86400000)}:p.startsWith("week_")?{expires:new Date(now+120*86400000)}:p.startsWith("month_")?{expires:new Date(now+65*86400000)}:{};
const alias=uid=>"Craque-"+crypto.createHash("sha256").update("lk-v4:"+uid).digest("hex").slice(0,8).toUpperCase();
const session=uid=>db.collection("lkSessions").doc(uid);
const resultRef=(uid,period)=>db.collection("lkRank").doc(uid+"_"+period);
exports.rankBegin=onCall(opts,async req=>{
 const uid=uidOf(req);if(req.data?.consent!==true)fail("failed-precondition","Autorização necessária");
 const now=Date.now(),periods=keys(now),id=crypto.randomUUID();
 // Fixed conditions for all participants on each UTC day; score is recomputed on the server.
 const seed=1+(crypto.createHash("sha256").update("lukinhas-official-v4:"+periods[0]).digest().readUInt32BE(0)%2147483646);
 await db.runTransaction(async t=>{let ref=session(uid),old=await t.get(ref);if(old.data()?.deleting)fail("failed-precondition","Exclusão em andamento");
 const account=await getAuth().getUser(uid);
 if(account.disabled)fail("permission-denied","Conta indisponível");
 if(old.exists&&now-Number(old.data().created)<10000)fail("resource-exhausted","Aguarde alguns segundos");t.set(ref,{id,seed,consentVersion:1,created:now,used:false,periods,expires:new Date(now+600000)})});
 return{id,seed};
});
exports.rankFinish=onCall(opts,async req=>{
 const uid=uidOf(req),id=req.data?.id,inputs=req.data?.inputs,now=Date.now();
 if(typeof id!=="string"||id.length!==36||!Array.isArray(inputs)||inputs.length!==5||!inputs.every(v=>D.validInput(v)&&Object.keys(v).length===4)||Object.keys(req.data).length!==2)fail("invalid-argument","Rodada inválida");
 return db.runTransaction(async t=>{
  const ref=session(uid),doc=await t.get(ref);if(!doc.exists)fail("failed-precondition","Inicie uma rodada oficial");
  const s=doc.data();if(s.id!==id||s.used||now-s.created>600000||now-s.created<3000)fail("failed-precondition","Rodada expirada, incompleta ou já utilizada");
  const tally=D.tally(s.seed,inputs,E),periods=keys(s.created),refs=periods.map(p=>resultRef(uid,p)),prior=await Promise.all(refs.map(r=>t.get(r)));
  for(let i=0;i<refs.length;i++){const old=prior[i];if(!old.exists||tally.score>Number(old.data().score))t.set(refs[i],{uid,alias:alias(uid),period:periods[i],score:tally.score,goals:tally.goals,updated:FieldValue.serverTimestamp(),...retention(periods[i],now)})}
  t.set(metricsRef(periods[0].slice(4)),{rounds:FieldValue.increment(1),goals:FieldValue.increment(tally.goals),expires:new Date(now+65*86400000)},{merge:true});
  t.update(ref,{used:true});return {...tally,alias:alias(uid)};
 });
});
exports.rankList=onCall(opts,async req=>{
 const period=req.data?.period;if(!PERIODS.includes(period))fail("invalid-argument","Período inválido");
 const p=keys(Date.now())[PERIODS.indexOf(period)];
 const snap=await db.collection("lkRank").where("period","==",p).orderBy("score","desc").limit(50).get();
 return snap.docs.map(d=>{const v=d.data();return{mine:v.uid===req.auth?.uid,alias:v.alias,score:v.score,goals:v.goals}});
});
exports.rankErase=onCall(opts,async req=>{
 const uid=uidOf(req);await session(uid).set({deleting:true,expires:new Date(Date.now()+86400000)});for(;;){const snap=await db.collection("lkRank").where("uid","==",uid).limit(400).get();if(snap.empty)break;const batch=db.batch();snap.docs.forEach(d=>batch.delete(d.ref));await batch.commit()}try{await getAuth().deleteUser(uid)}catch(e){if(e.code!=="auth/user-not-found")throw e}await session(uid).delete();return{ok:true};
});
exports.rankAdminStats=onCall(opts,async req=>{
 if(!isAdmin(req))fail("permission-denied","Acesso administrativo não autorizado");
 const user=await getAuth().getUser(req.auth.uid);
 if(user.disabled||user.customClaims?.lkAdmin!==true||!user.emailVerified||!corporate(user.email)||!user.providerData.some(p=>p.providerId==="google.com"))fail("permission-denied","Acesso administrativo revogado");
 const now=Date.now(),periods=keys(now),day=periods[0].slice(4),week=periods[1].slice(5),month=day.slice(0,7)+"-01";
 const [counts,snapshot]=await Promise.all([
  Promise.all(periods.map(p=>db.collection("lkRank").where("period","==",p).count().get())),
  db.collection("lkStatsDaily").where(FieldPath.documentId(),">=",month<week?month:week).where(FieldPath.documentId(),"<=",day).get()
 ]);
 const sums={day:{rounds:0,goals:0},week:{rounds:0,goals:0},month:{rounds:0,goals:0}};
 for(const doc of snapshot.docs){const v=doc.data();for(const [key,start] of Object.entries({day,week,month})){if(doc.id>=start){sums[key].rounds+=Number(v.rounds)||0;sums[key].goals+=Number(v.goals)||0}}}
 return {asOf:new Date(now).toISOString(),timezone:"UTC",active:{day:counts[0].data().count,week:counts[1].data().count,all:counts[2].data().count,month:counts[3].data().count},officialRounds:sums};
});
