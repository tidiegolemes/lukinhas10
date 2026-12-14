"use strict";
const assert = require("node:assert/strict");
const project = "demo-lukinhas10";
assert.equal(process.env.GCLOUD_PROJECT, project);
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9099");
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
const api = require("./index.cjs");
const auth = require("firebase-admin/auth").getAuth();
const db = require("firebase-admin/firestore").getFirestore();
const call = (name, user, data={}) => api[name].run({auth:user, data});
async function player() {
  const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo", {
    method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({returnSecureToken:true})
  });
  assert.ok(response.ok);
  const {idToken} = await response.json();
  const token = await auth.verifyIdToken(idToken);
  assert.equal(token.firebase.sign_in_provider, "anonymous");
  return {token, uid:token.uid};
}
async function test(){
  const [a,b] = await Promise.all([player(),player()]);
  assert.notEqual(a.uid,b.uid);
  const begin = user => call("rankBegin",user,{consent:true});
  await assert.rejects(begin(null),{code:"unauthenticated"});
  await assert.rejects(call("rankBegin",a),{code:"failed-precondition"});
  const [one,two] = await Promise.all([begin(a),begin(b)]);
  assert.equal(one.seed,two.seed);
  assert.notEqual(one.id,two.id);
  await assert.rejects(begin(a),{code:"resource-exhausted"});
  const inputs = Array(5).fill({x:5.6,z:4.1,power:1,bend:0});
  const miss = inputs.map(v=>({...v,x:12}));
  const finish = (user,id,shots=inputs) => call("rankFinish",user,{id,inputs:shots});
  await assert.rejects(call("rankFinish",a,{id:one.id,inputs,score:99999}),{code:"invalid-argument"});
  await assert.rejects(finish(a,one.id,inputs.slice(1)),{code:"invalid-argument"});
  await assert.rejects(finish(a,one.id),{code:"failed-precondition"});
  await new Promise(resolve=>setTimeout(resolve,3100));
  await assert.rejects(finish(b,one.id),{code:"failed-precondition"});
  const [high,low]=await Promise.all([finish(a,one.id),finish(b,two.id,miss)]);
  assert.ok(high.score>low.score);
  await assert.rejects(finish(a,one.id),{code:"failed-precondition"});
  for(const period of ["day","week","all","month"]){
    const rows = await call("rankList",b,{period});
    assert.deepEqual(rows,[{...high,mine:false},{...low,mine:true}]);
  }
  await assert.rejects(call("rankAdminStats",a),{code:"permission-denied"});
  await assert.rejects(call("rankAdminStats",null),{code:"permission-denied"});
  const admin=await auth.createUser({email:"admin@example.com",emailVerified:true});
  await auth.setCustomUserClaims(admin.uid,{lkAdmin:true});
  // A forged token-like object must still fail if the account has no Google provider.
  await assert.rejects(call("rankAdminStats",{uid:admin.uid,token:{lkAdmin:true,email_verified:true,firebase:{sign_in_provider:"google.com"}}}),{code:"permission-denied"});
  const monthKey="month_"+new Date().toISOString().slice(0,7);
  assert.equal((await db.collection("lkRank").where("period","==",monthKey).get()).size,2);
  const stats=await db.collection("lkStatsDaily").get();assert.equal(stats.size,1);assert.equal(stats.docs[0].data().rounds,2);
  const path = 'http://127.0.0.1:8080/v1/projects/'+project+'/databases/(default)/documents/lkRank/'+a.uid+'_all';
  for(const method of ["GET","PATCH"]){
    const r=await fetch(path,{method,...(method==="PATCH"?{body:'{"fields":{}}',headers:{"content-type":"application/json"}}:{})});
    assert.equal(r.status,403);
  }
  await call("rankErase",a);
  await assert.rejects(auth.getUser(a.uid),{code:"auth/user-not-found"});
  assert.equal((await db.doc("lkSessions/"+a.uid).get()).exists,false);
  assert.deepEqual(await call("rankList",b,{period:"all"}),[{...low,mine:true}]);
  await call("rankErase",b);
  assert.equal((await db.collection("lkRank").get()).size,0);
  console.log("PASS: two anonymous users, consent, cooldown, scoring, replay, all periods, rules, erasure");
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.terminate());
