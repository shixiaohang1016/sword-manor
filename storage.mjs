import { newGame, validateSave } from './engine.mjs';
const KEY='zhujian-manor.save.v1', BACKUP=KEY+'.backup';
function checksum(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(16);}
export function encodeSave(s){const data=JSON.stringify(s);return JSON.stringify({format:'zhujian-manor',version:1,checksum:checksum(data),data});}
export function decodeSave(raw){if(typeof raw!=='string'||raw.length>500000)throw new Error('存档文件过大或无效');const parsed=JSON.parse(raw);if(parsed.format!=='zhujian-manor'||typeof parsed.data!=='string'||checksum(parsed.data)!==parsed.checksum)throw new Error('存档校验失败，请选择未修改的山庄存档');return validateSave(JSON.parse(parsed.data));}
function db(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB)return reject(new Error('IndexedDB unavailable'));const req=indexedDB.open('zhujian-manor',1);req.onupgradeneeded=()=>req.result.createObjectStore('saves');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function idbGet(){const d=await db();try{return await new Promise((resolve,reject)=>{const q=d.transaction('saves').objectStore('saves').get('latest');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}finally{d.close();}}
async function idbSet(raw){const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction('saves','readwrite');tx.objectStore('saves').put(raw,'latest');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}finally{d.close();}}
let writeQueue=Promise.resolve();
export async function loadGame(){let recovered=false;const candidates=[];for(const k of[KEY,BACKUP]){try{const raw=localStorage.getItem(k);if(raw)candidates.push({raw,backup:k===BACKUP});}catch{}}
 try{const raw=await idbGet();if(raw)candidates.push({raw,backup:true});}catch{}
 const valid=[];for(const x of candidates)try{valid.push({state:decodeSave(x.raw),backup:x.backup});}catch{recovered=true;}
 valid.sort((a,b)=>b.state.updated-a.state.updated||b.state.revision-a.state.revision);if(valid[0])return{state:valid[0].state,recovered:recovered||valid[0].backup};return{state:newGame(),recovered};}
export function saveGame(s){const raw=encodeSave(s);let local=true;try{const old=localStorage.getItem(KEY);if(old)localStorage.setItem(BACKUP,old);localStorage.setItem(KEY,raw);}catch{local=false;}writeQueue=writeQueue.catch(()=>{}).then(()=>idbSet(raw));return writeQueue.then(()=>true,()=>local);}
export function listenSave(fn){window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue)try{fn(decodeSave(e.newValue));}catch{}});}
