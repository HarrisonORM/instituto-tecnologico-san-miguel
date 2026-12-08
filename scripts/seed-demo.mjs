// Carga y comprobación del operador. Las pruebas inyectan respuestas locales.
// No ejecutar contra servicios reales durante la implementación.
import fs from "node:fs";
import process from "node:process";
import console from "node:console";
import { URL, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { demoPassword } from "./lib/demo-password.mjs";
import { demoSeedTag, DemoSeedError, planDemoAccounts, checkDemoStructure } from "./lib/demo-seed-ownership.mjs";

const tag = demoSeedTag;
export async function runDemoSeed({ env = process.env, fetchImpl = globalThis.fetch, checkOnly = false, writeMap = payload => {
  fs.mkdirSync("work", { recursive: true });
  fs.writeFileSync("work/seed-map.json", JSON.stringify(payload, null, 2) + "\n", { mode: 0o600 });
} } = {}) {
const base = env.NEXT_PUBLIC_SUPABASE_URL;
const secret = env.SUPABASE_SECRET_KEY;
const password = env.DEMO_SEED_PASSWORD;
const expected = env.DEMO_PROJECT_REF;

function uuid(value) {
  const hex = createHash("sha256").update(`${tag}:${value}`).digest("hex");
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`;
}
async function api(path, body, method = "GET", prefer = "return=representation") {
  let response;
  try {
    response = await fetchImpl(`${base}${path}`, {
      method, redirect: "error", signal: globalThis.AbortSignal.timeout(20000),
      headers: { apikey: secret, "Content-Type": "application/json", Prefer: prefer },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    const code = error?.cause?.code ?? error?.code;
    if (["ENOTFOUND", "EAI_AGAIN"].includes(code)) {
      throw new DemoSeedError("No se pudo resolver la dirección de Supabase. Revisa la URL y el estado del proyecto en el panel; una pausa es una posibilidad, no un diagnóstico confirmado. Conserva los registros antes de repetir una carga.");
    }
    if (error?.name === "TimeoutError" || ["ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT"].includes(code)) {
      throw new DemoSeedError("Supabase no respondió dentro del tiempo permitido. Conserva los registros y comprueba el estado antes de repetir una carga; una solicitud de escritura podría haberse recibido.");
    }
    throw new DemoSeedError("No se pudo conectar con Supabase. Revisa la conexión y el estado del proyecto. Conserva los registros antes de repetir una carga; no se muestran datos privados.");
  }
  if (!response.ok) throw new DemoSeedError(`Carga detenida por respuesta HTTP ${response.status}. Conservar los registros existentes y revisar antes de repetir.`);
  const text = await response.text(); return text ? JSON.parse(text) : null;
}
async function rows(table, values) {
  if (!values.length) return;
  await api(`/rest/v1/${table}?on_conflict=id`, values, "POST", "resolution=ignore-duplicates,return=minimal");
}
async function list(table, select = "*", order = "id") {
  const result = [];
  for (let page = 0; page < 50; page++) {
    const batch = await api(`/rest/v1/${table}?select=${select}&order=${order}&limit=100&offset=${result.length}`);
    if (!Array.isArray(batch)) throw new DemoSeedError("Respuesta de directorio no válida. No se continúa la carga.");
    if (!batch.length) return result;
    result.push(...batch);
  }
  throw new DemoSeedError("Directorio inesperadamente grande. Revisar el destino antes de cargar.");
}
async function run() {
  if (!checkOnly && (env.DEMO_SEED_ALLOWED !== "true" || env.DEMO_ACCEPT_SAMPLE_DATA !== "true")) throw new DemoSeedError("Carga deshabilitada: requiere aceptar expresamente el destino y los datos de ejemplo.");
  if (!base || !secret?.startsWith("sb_secret_") || (!checkOnly && (!password || password.length<16)) || !expected) throw new DemoSeedError("Falta configuración privada para la carga ficticia.");
  const url = new URL(base);
  if (url.origin !== base || url.protocol !== "https:" || url.hostname !== `${expected}.supabase.co` || !/^[a-z0-9]{20}$/.test(expected)) throw new DemoSeedError("El destino no coincide con el proyecto autorizado.");
  const fixture = JSON.parse(fs.readFileSync(new URL("../supabase/fixtures/accounts.json", import.meta.url), "utf8"));
  const existingProfiles = await list("profiles", "id,seed_tag,state,document_number,program_id" );
  const existingRoles = await list("user_roles", "user_id,role", "user_id,role" );
  const authUsers=[];
  for (let page=1;page<=20;page++) {
    const result=await api(`/auth/v1/admin/users?page=${page}&per_page=100`);
    if (!Array.isArray(result?.users)) throw new DemoSeedError("Respuesta Auth no válida. No se continúa la carga.");
    authUsers.push(...result.users);
    if(result.users.length<100) break;
    if(page===20) throw new DemoSeedError("Directorio inesperadamente grande: revisar el destino.");
  }
  const ownership = planDemoAccounts(fixture, existingProfiles, existingRoles, authUsers, uuid);
  const structures = [
    ["programs", [0,1,2,3,4].map(i=>`program-${i}`)], ["periods", ["period"]],
    ["subjects", [0,1,2,3].map(i=>`subject-${i}`)], ["groups", [0,1,2,3,4,5].map(i=>`group-${i}`)],
    ["categories", [0,1,2,3].flatMap(i=>[0,1].map(n=>`category-${i}-${n}`))],
    ["tasks", [0,1,2,3,4,5].flatMap(i=>[0,1].map(n=>`task-${i}-${n}`))],
  ];
  for (const [table, names] of structures) checkDemoStructure(table, await list(table), new Set(names.map(uuid)));
  const previousSubmissions = await list("submissions", "id,student_id,task_id");
  const ownedIds = new Set(ownership.plans.flatMap(plan=>plan.user?[plan.user.id]:[]));
  const taskIds = new Set(structures.find(([table])=>table==="tasks")[1].map(uuid));
  if (previousSubmissions.some(row=>!ownedIds.has(row.student_id)||!taskIds.has(row.task_id)||row.id!==uuid(`submission-${row.student_id}-${row.task_id}`))) {
    throw new DemoSeedError("Hay entregas ajenas a la muestra. Se conserva su historial y se detiene la carga.");
  }
  const summary = { sampleAccounts: fixture.accounts.length, newAuthAccounts: ownership.plans.filter(plan=>!plan.user).length,
    newProfiles: ownership.plans.filter(plan=>!plan.profile).length, preservedProfiles: ownership.preservedProfiles, preservedAuthUsers: ownership.preservedAuthUsers };
  if (checkOnly) return { ...summary, mode: "check", writes: 0 };
  if (ownership.plans.some(plan=>plan.user || plan.profile)) throw new DemoSeedError("La muestra ya tiene una carga iniciada. No se repite ni repara automáticamente; usa seed:check y revisa su estado antes de continuar.");
  const accounts=[];
  for(const plan of ownership.plans) {
    const { item } = plan;
    if(!item.email.toLowerCase().endsWith(".invalid")) throw new DemoSeedError("La semilla solo admite direcciones ficticias .invalid.");
    const user=await api("/auth/v1/admin/users",{email:item.email,password:demoPassword(password,item.fixture_id),email_confirm:true,app_metadata:{seed_tag:tag,fixture_id:item.fixture_id}},"POST");
    if (!user || typeof user.id!=="string" || !/^[0-9a-f-]{36}$/i.test(user.id)) throw new DemoSeedError("Respuesta de alta no válida. Revisar las cuentas creadas antes de repetir.");
    if (user.email?.toLowerCase() !== item.email.toLowerCase() || user.app_metadata?.seed_tag !== tag || user.app_metadata.fixture_id !== item.fixture_id
      || authUsers.some(existing=>existing.id===user.id) || existingProfiles.some(existing=>existing.id===user.id) || accounts.some(existing=>existing.id===user.id)) {
      throw new DemoSeedError("El alta no devolvió una identidad nueva y reconocida de la muestra. No se vincula ni modifica otro perfil.");
    }
    accounts.push({...item,id:user.id});
    await rows("profiles",[{id:user.id,full_name:item.full_name,document_number:item.document_number,seed_tag:tag}]);
    await api("/rest/v1/user_roles?on_conflict=user_id,role",[{user_id:user.id,role:item.role}],"POST","resolution=ignore-duplicates,return=minimal");
  }
  const programs=[{id:uuid("program-0"),name:"Desarrollo de Software"},{id:uuid("program-1"),name:"Redes y Telecomunicaciones"},{id:uuid("program-2"),name:"Auxiliar Contable"},{id:uuid("program-3"),name:"Auxiliar Administrativo"},{id:uuid("program-4"),name:"Mantenimiento y Reparación de Equipos Biomédicos"}];
  await rows("programs",programs);
  const start=new Date(); const end=new Date(start.getTime()+180*86400000);
  const period={id:uuid("period"),name:"Período académico de prueba",starts_on:start.toISOString().slice(0,10),ends_on:end.toISOString().slice(0,10)};
  await rows("periods",[period]);
  const subjects=["Fundamentos de Programación","Bases de Datos","Fundamentos de Redes","Servicios de Telecomunicaciones"].map((name,i)=>({id:uuid(`subject-${i}`),program_id:programs[Math.floor(i/2)].id,name}));
  await rows("subjects",subjects);
  const groups=[0,0,1,2,2,3].map((subject,i)=>({id:uuid(`group-${i}`),subject_id:subjects[subject].id,period_id:period.id,name:`Grupo ${i+1}`}));
  await rows("groups",groups);
  const teachers=accounts.filter(a=>a.role==="teacher");
  const teacherIndex=[0,0,1,2,2,3];
  await api("/rest/v1/teacher_groups?on_conflict=teacher_id,group_id",groups.map((g,i)=>({group_id:g.id,teacher_id:teachers[teacherIndex[i]].id})),"POST","resolution=ignore-duplicates,return=minimal");
  const academic=accounts.find(a=>a.role==="academic_admin");
  await api("/rest/v1/user_permissions?on_conflict=user_id,permission",["structure.manage","enrollment.manage","evaluation.manage","identity.manage","period.close","contact.manage"].map(permission=>({user_id:academic.id,permission})),"POST","resolution=ignore-duplicates,return=minimal");
  const enrollments=[]; let a=0,b=0;
  for(const student of accounts.filter(p=>p.role==="student")) {
    const software=student.program===programs[0].name;
    const index=software?a++:b++;
    const chosen=software?[index<10?0:1,2]:[index<10?3:4,5];
    for(const g of chosen) enrollments.push({student_id:student.id,group_id:groups[g].id});
    await api(`/rest/v1/profiles?id=eq.${student.id}&program_id=is.null`,{program_id:programs[software?0:1].id},"PATCH","return=minimal");
  }
  await api("/rest/v1/enrollments?on_conflict=student_id,group_id",enrollments,"POST","resolution=ignore-duplicates,return=minimal");
  const categories=subjects.flatMap((s,i)=>[{id:uuid(`category-${i}-0`),subject_id:s.id,period_id:period.id,name:"Actividades prácticas",weight:60},{id:uuid(`category-${i}-1`),subject_id:s.id,period_id:period.id,name:"Evaluación de cierre",weight:40}]);
  await rows("categories",categories);
  const tasks=groups.flatMap((g,i)=>[0,1].map(n=>({id:uuid(`task-${i}-${n}`),group_id:g.id,category_id:categories.find(c=>c.subject_id===g.subject_id&&c.name===(n?"Evaluación de cierre":"Actividades prácticas")).id,author_id:teachers[teacherIndex[i]].id,title:n?"Actividad integradora de ejemplo":"Práctica inicial de ejemplo",description:"Actividad ficticia para recorrer la plataforma. No corresponde a un programa académico real.",due_at:new Date(start.getTime()+(n?7:-1)*86400000).toISOString()})));
  await rows("tasks",tasks);
  const submissions=[],versions=[];
  for(const [i,e] of enrollments.entries()) {
    for(const task of tasks.filter(t=>t.group_id===e.group_id)) {
      const id=uuid(`submission-${e.student_id}-${task.id}`);
      const delivered=i%3!==0; const graded=delivered&&i%2===0;
      submissions.push({id,task_id:task.id,student_id:e.student_id,current_version:delivered?1:0,grade:graded?3.8:null,graded_by:graded?task.author_id:null,graded_at:graded?start.toISOString():null});
      if(delivered) versions.push({id:uuid(`version-${id}`),submission_id:id,version:1,body:"Evidencia textual ficticia. Los documentos se incorporarán en la demostración posterior.",submitted_at:start.toISOString(),late:new Date(task.due_at)<start});
    }
  }
  await rows("submissions",submissions); await rows("submission_versions",versions);
  const previousSubmissionIds = new Set(previousSubmissions.map(row=>row.id));
  for(const submission of submissions.filter(s=>s.grade!==null && !previousSubmissionIds.has(s.id))) {
    const history=await api(`/rest/v1/grade_history?submission_id=eq.${submission.id}&select=id&limit=1`);
    if(!history.length) await api("/rest/v1/grade_history",{submission_id:submission.id,old_grade:null,new_grade:submission.grade,actor_id:submission.graded_by,reason:"Calificación ficticia inicial"},"POST","return=minimal");
  }
  await writeMap({tag,project:expected,accounts:accounts.map(({fixture_id,id,role})=>({fixture_id,id,role})),period:period.id});
  return { ...summary, mode: "write" };
}
return run();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runDemoSeed({checkOnly:process.argv.includes("--check")}).then(summary=>{
    console.log(summary.mode === "check" ? "Comprobación de solo lectura completada. No se creó ni modificó ninguna cuenta." : "Carga de ejemplo completada. Las cuentas ajenas a la muestra se conservaron. No se enviaron correos.");
    console.log(`Muestra: ${summary.sampleAccounts} cuentas; nuevas cuentas Auth: ${summary.newAuthAccounts}; perfiles propios conservados: ${summary.preservedProfiles}.`);
  }).catch(error=>{
    console.error(error instanceof DemoSeedError ? error.message : "Carga detenida. Revisar destino y registros antes de repetir; no se muestran datos privados.");
    process.exitCode=1;
  });
}
