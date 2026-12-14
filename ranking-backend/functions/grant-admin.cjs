"use strict";
const {initializeApp,applicationDefault}=require("firebase-admin/app");
const {getAuth}=require("firebase-admin/auth");
const email=process.argv[2]?.trim().toLowerCase();
if(!email||!email.endsWith("@eyagencia.com.br")||email.includes(" "))throw Error("Informe um email corporativo EYAGENCIA autorizado.");
const app=initializeApp({projectId:"lukinhas10-games",credential:applicationDefault()});
(async()=>{const auth=getAuth(app),user=await auth.getUserByEmail(email);if(user.disabled||!user.emailVerified||!user.providerData.some(p=>p.providerId==="google.com"))throw Error("A conta precisa entrar com Google e possuir email verificado.");await auth.setCustomUserClaims(user.uid,{...(user.customClaims||{}),lkAdmin:true});console.log("Permissão administrativa atribuída. Reentre no painel.");})().catch(e=>{console.error(e.message);process.exitCode=1;});
