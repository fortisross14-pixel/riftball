import type { World } from './types';
import { CURRENT_VERSION, SEASON, TEAM_COUNT, isLegacyWorld, normalizeWorld } from './engine';
const DB_NAME='riftball-chronicle-v1';
const STORE='worlds';
/** Export file format tag. Older tags are still read when the world inside is a current one. */
export const SAVE_FORMAT='riftball-world-v7';
const KNOWN_FORMATS=new Set(['riftball-world-v1','riftball-world-v2','riftball-world-v3','riftball-world-v4','riftball-world-v5','riftball-world-v6',SAVE_FORMAT]);
/** The oldest world version that can still be loaded. Version 5 is the Spanish world: older saves have English names and go to the old-version screen. */
export const OLDEST_LOADABLE_VERSION=5;
export class SaveConflict extends Error {constructor(){super('Otra pestaña ha guardado una versión más reciente de este mundo.');}}
/** A save from an older, incompatible version of the game (the 80-club world). */
export class LegacySaveError extends Error {constructor(){super('Esta crónica es de una versión antigua del juego y no se puede cargar.');this.name='LegacySaveError';}}
export type LoadedSave = { kind:'world'; world:World; revision:number } | { kind:'legacy'; raw:unknown; revision:number };
const openDB=()=>new Promise<IDBDatabase>((resolve,reject)=>{
 const request=indexedDB.open(DB_NAME,1);
 request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE);};
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});
/** True when a stored world is too old to load: the 80-club format, or any version before the Spanish world. */
export function isLegacySave(world:unknown):boolean{
 if(isLegacyWorld(world))return true;
 const v=(world as {version?:unknown}).version;
 return typeof v!=='number'||v<OLDEST_LOADABLE_VERSION;
}

/* ------------------------------------------------------------ slots and atomic writes (v0.7 §8) */

/** What a slot's list row shows, kept apart from the (large) world so listing is cheap. */
export type SlotMeta = { name:string; season:number; week:number; champion:string; savedAt:number };
export type StoredRecord = { world:World; revision:number };
/** The autosave keeps the original key, so saves from before slots load as the autosave. */
export const AUTO_SLOT='main';
export const MANUAL_SLOTS=['slot-1','slot-2','slot-3'] as const;
export type SlotKey=typeof AUTO_SLOT|typeof MANUAL_SLOTS[number];
const tmpKey=(k:string)=>`${k}.tmp`,bakKey=(k:string)=>`${k}.bak`,metaKey=(k:string)=>`meta:${k}`;

/**
 * The key-value store under the saves. `commit` must be atomic: it moves the finished temporary copy
 * into place, keeps the previous save as a backup and writes the slot's row, all or nothing.
 */
export interface SaveStore {
 get(key:string):Promise<unknown>;
 put(key:string,value:unknown):Promise<void>;
 del(keys:string[]):Promise<void>;
 commit(key:string,meta:SlotMeta,expectRevision?:number):Promise<void>;
}

/** IndexedDB: every call is its own transaction, and `commit` is one transaction. */
export const idbStore=():SaveStore=>{
 const run=<T,>(mode:IDBTransactionMode,work:(s:IDBObjectStore,fail:(e:Error)=>void)=>(()=>T)|void)=>openDB().then(db=>new Promise<T>((resolve,reject)=>{
  const tx=db.transaction(STORE,mode);let err:Error|undefined;let out:(()=>T)|void;
  out=work(tx.objectStore(STORE),(e)=>{err=e;tx.abort();});
  tx.oncomplete=()=>{db.close();resolve(out?out():undefined as T);};
  tx.onabort=()=>{db.close();reject(err??tx.error??new Error('Se interrumpió el guardado'));};
  tx.onerror=()=>{};
 }));
 return {
  get:(key)=>run<unknown>('readonly',(s)=>{const r=s.get(key);return ()=>r.result;}),
  put:(key,value)=>run<void>('readwrite',(s)=>{s.put(value,key);}),
  del:(keys)=>run<void>('readwrite',(s)=>{for(const k of keys)s.delete(k);}),
  commit:(key,meta,expect)=>run<void>('readwrite',(s,fail)=>{
   const tmp=s.get(tmpKey(key)),cur=s.get(key);
   let pending=2;
   const go=()=>{
    if(--pending)return;
    if(!tmp.result){fail(new Error('No hay copia temporal que confirmar.'));return;}
    const actual=(cur.result as StoredRecord|undefined)?.revision??0;
    if(expect!==undefined&&actual!==expect){fail(new SaveConflict());return;}
    if(cur.result)s.put(cur.result,bakKey(key));
    s.put(tmp.result,key);s.delete(tmpKey(key));s.put(meta,metaKey(key));
   };
   tmp.onsuccess=go;cur.onsuccess=go;
  }),
 };
};

/** An in-memory store for tests. `crashAt` makes one step throw, as if the tab closed right there. */
export function memoryStore(){
 const data=new Map<string,unknown>();
 const control={crashAt:undefined as undefined|'put'|'commit'};
 const crash=(step:'put'|'commit')=>{if(control.crashAt===step){control.crashAt=undefined;throw new Error(`crash during ${step}`);}};
 const store:SaveStore={
  get:async(key)=>structuredClone(data.get(key)),
  put:async(key,value)=>{crash('put');data.set(key,structuredClone(value));},
  del:async(keys)=>{for(const k of keys)data.delete(k);},
  commit:async(key,meta,expect)=>{
   crash('commit');
   const tmp=data.get(tmpKey(key)),cur=data.get(key) as StoredRecord|undefined;
   if(!tmp)throw new Error('No hay copia temporal que confirmar.');
   if(expect!==undefined&&(cur?.revision??0)!==expect)throw new SaveConflict();
   if(cur)data.set(bakKey(key),cur);
   data.set(key,tmp);data.delete(tmpKey(key));data.set(metaKey(key),meta);
  },
 };
 return {store,data,control};
}

/** The row a slot shows: its name, where the season is and who the current world champion is. */
export function slotMeta(world:World,name:string):SlotMeta{
 const last=[...world.trophies].reverse().find(t=>t.competition==='GRAND RIFT CHAMPIONSHIP');
 const champion=last?world.teams.find(t=>t.id===last.teamId)?.name??'—':'—';
 return {name,season:world.season,week:world.week,champion,savedAt:Date.now()};
}

/**
 * Writes a slot so that a crash at any point leaves a loadable save: first the whole record goes to a
 * temporary key, then one atomic commit moves it into place and keeps the previous one as a backup.
 */
export async function writeSlot(store:SaveStore,key:string,record:StoredRecord,name:string,expectRevision?:number){
 await store.put(tmpKey(key),record);
 await store.commit(key,slotMeta(record.world,name),expectRevision);
}

const usable=(r:unknown):r is StoredRecord=>!!r&&typeof r==='object'&&!!(r as StoredRecord).world&&typeof (r as StoredRecord).world==='object'&&Array.isArray((r as StoredRecord).world.teams);

/** Reads a slot, falling back to its backup if the main copy is missing or damaged. */
export async function readSlot(store:SaveStore,key:string):Promise<(LoadedSave&{recovered:boolean})|null>{
 for(const [k,recovered] of [[key,false],[bakKey(key),true]] as const){
  let found:unknown;
  try{found=await store.get(k);}catch{continue;}
  if(!usable(found))continue;
  // Old 80-club saves are never half-loaded: the shell offers to export them or start over.
  if(isLegacySave(found.world))return {kind:'legacy',raw:found.world,revision:found.revision??0,recovered};
  if(!Number.isInteger(found.world.version)||found.world.version>CURRENT_VERSION)continue;
  try{return {kind:'world',world:normalizeWorld(found.world),revision:found.revision??0,recovered};}catch{continue;}
 }
 return null;
}

export async function listSlots(store:SaveStore=idbStore()):Promise<Record<SlotKey,SlotMeta|null>>{
 const out={} as Record<SlotKey,SlotMeta|null>;
 for(const k of [AUTO_SLOT,...MANUAL_SLOTS] as SlotKey[]){try{out[k]=(await store.get(metaKey(k)) as SlotMeta|undefined)??null;}catch{out[k]=null;}}
 return out;
}
export async function deleteSlot(key:SlotKey,store:SaveStore=idbStore()){await store.del([key,tmpKey(key),bakKey(key),metaKey(key)]);}

/** Copies the current world into a manual slot. */
export async function saveToSlot(key:typeof MANUAL_SLOTS[number],world:World,name:string,store:SaveStore=idbStore()){await writeSlot(store,key,{world,revision:1},name);}
export async function loadSlot(key:SlotKey,store:SaveStore=idbStore()){return readSlot(store,key);}

/** The autosave: the world being played. A revision check keeps two tabs from overwriting each other. */
export async function loadSave(store:SaveStore=idbStore()):Promise<(LoadedSave&{recovered:boolean})|null>{return readSlot(store,AUTO_SLOT);}
export async function saveWorld(world:World,knownRevision:number,store:SaveStore=idbStore()):Promise<number>{
 await writeSlot(store,AUTO_SLOT,{world,revision:knownRevision+1},ES_AUTOSAVE,knownRevision);
 return knownRevision+1;
}
export async function deleteSave(store:SaveStore=idbStore()):Promise<void>{await deleteSlot(AUTO_SLOT,store);}
const ES_AUTOSAVE='Autoguardado';
/** The exported file's text. Kept separate from the download so it can be round-trip tested. */
export function serializeWorld(world:World):string{return JSON.stringify({format:SAVE_FORMAT,world});}
function download(text:string,filename:string){const blob=new Blob([text],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export function exportSave(world:World){download(serializeWorld(world),`riftball-temporada-${world.season}.json`);}
/** Export an old, unloadable save exactly as stored, so nothing is lost. */
export function exportLegacySave(raw:unknown){download(JSON.stringify({format:'riftball-world-legacy',world:raw}),'riftball-cronica-antigua.json');}
export function validateImport(input:unknown):World{
 if(typeof input!=='object'||input===null)throw new Error('El archivo no es una partida válida.');
 const item=input as {format?:string;world?:World};const w=item.world;
 if(!item.format||!KNOWN_FORMATS.has(item.format)||!w||typeof w!=='object')throw new Error('Este archivo no es una partida de Riftball.');
 if(isLegacySave(w))throw new LegacySaveError();
 const fail=()=>{throw new Error('Esta partida de Riftball está dañada o incompleta.');};
 if(!Number.isInteger(w.version)||w.version>CURRENT_VERSION)fail();
 if(!Array.isArray(w.teams)||w.teams.length!==TEAM_COUNT||!w.teams.every(t=>t&&typeof t.id==='string'&&Array.isArray(t.roster)))fail();
 if(!Array.isArray(w.players)||!Array.isArray(w.matches)||!Array.isArray(w.news)||!Array.isArray(w.trophies)||!Array.isArray(w.retired)||!Array.isArray(w.history))fail();
 if(!Number.isInteger(w.rng)||!Number.isInteger(w.season)||w.season<1||!Number.isInteger(w.week)||w.week<1||w.week>SEASON.NEW_SEASON)fail();
 return normalizeWorld(w);
}
