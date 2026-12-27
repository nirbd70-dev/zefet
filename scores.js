// Shared high-score table (Firebase, free plan). Empty CONFIG = the table is switched off and the game is unchanged.
// These two values are public by design; what protects the table is firestore.rules.
{
'use strict';
const CONFIG={projectId:'zefet-110b0',apiKey:'AIzaSyB8Anbe8UNWJUrMYpeslUKkN1qnf9qIpsA'};
const T=window.ZEFET_TEST||{}, C=T.config||CONFIG;
const AUTH=T.auth||'https://identitytoolkit.googleapis.com', TOK=T.token||'https://securetoken.googleapis.com', STORE=T.store||'https://firestore.googleapis.com';
const TOP=20, MAX=10000000, DOCS=`${STORE}/v1/projects/${C.projectId}/databases/(default)/documents`;
const me={name:'',uid:'',refresh:'',sentName:'',sentBest:0,top:[]};
try{Object.assign(me,JSON.parse(localStorage.getItem('zefet-board')||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem('zefet-board',JSON.stringify(me))}catch(e){}};
async function call(url,body,token,method='POST'){
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),9000);
  try{
    const r=await fetch(url,{method,signal:stop.signal,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error((j.error&&j.error.message)||'http '+r.status);e.status=r.status;throw e;}
    return j;
  }finally{clearTimeout(t);}
}
// Every phone gets its own anonymous id, so a player can only change their own row.
let tok='',till=0;
async function token(){
  if(tok&&Date.now()<till)return tok;
  if(me.refresh){
    try{const j=await call(`${TOK}/v1/token?key=${C.apiKey}`,{grant_type:'refresh_token',refresh_token:me.refresh});
      tok=j.id_token;till=Date.now()+(j.expires_in-60)*1000;me.refresh=j.refresh_token;me.uid=j.user_id;keep();return tok;
    }catch(e){if(e.status!==400)throw e;}
  }
  const j=await call(`${AUTH}/v1/accounts:signUp?key=${C.apiKey}`,{returnSecureToken:true});
  tok=j.idToken;till=Date.now()+(j.expiresIn-60)*1000;me.refresh=j.refreshToken;me.uid=j.localId;me.sentBest=0;me.sentName='';keep();return tok;
}
let busy=null;
const push=best=>busy=(busy||Promise.resolve()).catch(()=>{}).then(async()=>{
  best=Math.min(MAX,Math.round(best));
  if(!me.name||best<1||(best<=me.sentBest&&me.name===me.sentName))return;
  const t=await token(),name=me.name,score=Math.max(best,me.sentBest);
  await call(`${DOCS}/scores/${me.uid}?key=${C.apiKey}`,{fields:{name:{stringValue:name},score:{integerValue:String(score)}}},t,'PATCH');
  me.sentBest=score;me.sentName=name;keep();
});
const clean=s=>s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,12).trim();
window.BOARD={
  on:!!(C.projectId&&C.apiKey),
  get name(){return me.name},get uid(){return me.uid},get saved(){return me.top},
  setName(s){const n=clean(s);if(!n)return false;me.name=n;keep();return true;},
  push,
  async load(){
    const j=await call(`${DOCS}:runQuery?key=${C.apiKey}`,{structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'score'},direction:'DESCENDING'}],limit:TOP}});
    me.top=j.filter(r=>r.document).map(r=>({id:r.document.name.split('/').pop(),name:clean(String(r.document.fields.name.stringValue||'')),score:+r.document.fields.score.integerValue||0}));
    keep();return me.top;
  }
};
}
