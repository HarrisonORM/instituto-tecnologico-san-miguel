import { URL } from 'node:url';
import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import { Buffer } from "node:buffer";
import process from "node:process";
import ts from "typescript";
function moduleUrl(source) { return `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString("base64")}`; }
const policy=moduleUrl(await fs.readFile(new URL("../src/lib/sensitive-actions.ts",import.meta.url),"utf8"));
const source=(await fs.readFile(new URL("../src/client/api.ts",import.meta.url),"utf8")).replace('"@/lib/sensitive-actions"',JSON.stringify(policy));
const {InstituteClient}=await import(moduleUrl(source));
async function fixture(run,handler) {
  const previous=globalThis.fetch;const requests=[];
  globalThis.fetch=async(path,options={})=>{
    requests.push({path,options});
    if(path==="/api/auth/login"||path==="/api/auth/refresh")return globalThis.Response.json({data:{access_token:path.endsWith("refresh")?"new-test-access":"test-access",refresh_token:"test-refresh",expires_in:3600,token_type:"bearer"}});
    if(path==="/api/me")return globalThis.Response.json({data:{profile:{id:"test-user"},roles:[],permissions:[]}});
    if(path==="/api/auth/logout")return globalThis.Response.json({data:null});
    return handler(path,options,requests);
  };
  try {const api=new InstituteClient();await api.login("test@example.invalid","synthetic-password");await run(api,requests);}finally{globalThis.fetch=previous;}
}
test("carga todas las páginas en vez de truncar registros al llegar a cien",()=>fixture(async(api,requests)=>{
  const result=await api.listAll("tasks");assert.equal(result.length,205);assert.equal(new Set(result.map(r=>r.id)).size,205);
  assert.deepEqual(requests.filter(r=>r.path.startsWith("/api/backend/")).map(r=>new URL(r.path,"http://local.invalid").searchParams.get("offset")),["0","100","200"]);
},path=>{const offset=Number(new URL(path,"http://local.invalid").searchParams.get("offset"));return globalThis.Response.json({data:Array.from({length:Math.min(100,205-offset)},(_,i)=>({id:offset+i}))});}));
test("una paginación incompleta se rechaza sin devolver una lista aparentemente completa",()=>fixture(async api=>{await assert.rejects(api.listAll("tasks"));},path=>new URL(path,"http://local.invalid").searchParams.get("offset")==="0"?globalThis.Response.json({data:Array.from({length:100},(_,id)=>({id}))}):globalThis.Response.json({error:"Fallo controlado"},{status:503})));
test("descargar renueva una sesión vencida una sola vez y conserva el archivo",()=>{
  let files=0;
  return fixture(async(api,requests)=>{const blob=await api.download("test-file");assert.equal(await blob.text(),"contenido de prueba");assert.equal(requests.filter(r=>r.path==="/api/auth/refresh").length,1);},(path,options)=>{
    assert.equal(path,"/api/files/test-file");files++;
    if(files===1)return globalThis.Response.json({error:"Sesión vencida"},{status:401});
    assert.equal(options.headers.Authorization,"Bearer new-test-access");return new globalThis.Response("contenido de prueba");
  });
});
test("un archivo denegado por permisos no provoca una renovación ni un reintento",()=>fixture(async(api,requests)=>{await assert.rejects(api.download("denied"),e=>e.status===403);assert.equal(requests.filter(r=>r.path==="/api/auth/refresh").length,0);},()=>globalThis.Response.json({error:"Denegado"},{status:403})));

test("una descarga tardía no devuelve datos después de cerrar la sesión",async()=>{
  let resolve;
  await fixture(async(api,requests)=>{
    const pending=api.download("old-session");await api.logout();resolve(new globalThis.Response("datos de una sesión anterior"));
    await assert.rejects(pending,e=>e.status===401);assert.equal(requests.filter(r=>r.path==="/api/auth/refresh").length,0);
  },()=>new Promise(done=>{resolve=done;}));
});
test("la subida renueva solo ante 401, conservando la ruta y sin sobrescritura",async()=>{
  const keys=["NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  process.env.NEXT_PUBLIC_SUPABASE_URL="https://abcdefghijklmnopqrst.supabase.co";process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test";let uploads=0;
  try{await fixture(async(api,requests)=>{await api.storageUpload("owner/file.pdf",new globalThis.File(["test"],"test.pdf",{type:"application/pdf"}));assert.equal(uploads,2);assert.equal(requests.filter(r=>r.path==="/api/auth/refresh").length,1);},(path,options)=>{
    assert.equal(path,"https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/evidence/owner/file.pdf");assert.equal(options.headers["x-upsert"],"false");uploads++;
    return uploads===1?globalThis.Response.json({error:"Sesión vencida"},{status:401}):globalThis.Response.json({id:"test-upload"});
  });}finally{for(const key of keys){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}}
});
