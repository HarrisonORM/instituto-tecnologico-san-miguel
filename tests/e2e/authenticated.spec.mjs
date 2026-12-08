import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import ts from 'typescript';

// Transporte controlado: prueba el frontend real sin tocar Auth, correo o datos remotos.
const fixtures=await fs.readFile(new URL('../../supabase/fixtures/accounts.json',import.meta.url),'utf8');
const source=(await fs.readFile(new URL('../../src/lib/preview-data.ts',import.meta.url),'utf8')).replace('import fixtures from "../../supabase/fixtures/accounts.json";',`const fixtures=${fixtures};`);
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {createPreview,selectPreview,previewViewer}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const tokens={access_token:'controlled-browser-access',refresh_token:'controlled-browser-refresh',expires_in:3600,token_type:'bearer'};

async function transport(context,role,post=()=>undefined){
  const actor=previewViewer(role).fixture_id;
  const data=selectPreview(createPreview(role,true),role,actor);
  await context.route('**/*',async route=>{
    const request=route.request();const url=new URL(request.url());
    if(url.origin!=='http://127.0.0.1:3001')return route.abort();
    if(!url.pathname.startsWith('/api/'))return route.continue();
    const reply=(value,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(status>=400?{error:value}:{data:value})});
    if(url.pathname==='/api/auth/login'||url.pathname==='/api/auth/verify'||url.pathname==='/api/auth/mfa-verify')return reply(tokens);
    if(url.pathname==='/api/me')return reply({profile:data.profiles.find(row=>row.id===actor),roles:[{role}],permissions:(data.user_permissions??[]).filter(row=>row.user_id===actor)});
    if(url.pathname==='/api/auth/mfa-list')return reply([{id:'controlled-factor',status:'verified',factor_type:'totp'}]);
    if(url.pathname==='/api/auth/mfa-challenge')return reply({id:'controlled-challenge'});
    if(url.pathname==='/api/auth/password'||url.pathname==='/api/auth/logout')return reply(null);
    if(url.pathname.startsWith('/api/backend/')){
      const resource=url.pathname.split('/').pop();
      if(request.method()==='GET')return reply((data[resource]??[]).slice(Number(url.searchParams.get('offset')??0),Number(url.searchParams.get('offset')??0)+100));
      const handled=await post({resource,body:request.postDataJSON(),request,data,actor,reply});
      if(handled!==undefined)return handled;
      if(resource==='group_roster')return reply(data.roster??[]);
      return reply(null);
    }
    return route.abort();
  });
  return {data,actor};
}
async function login(page){await page.goto('/acceso');await page.locator('[name=email]').fill('controlled@example.invalid');await page.locator('[name=password]').fill('Controlled-local-123!');await page.getByRole('button',{name:'Ingresar al campus',exact:true}).click();await expect(page).toHaveURL(/\/campus$/);await expect(page.locator('.portal-sidebar')).toBeVisible();}
async function nav(page,name){await page.locator('.portal-sidebar').getByRole('button',{name,exact:true}).click();}

test('MFA: cancelar, rechazar código y verificar antes de una sola escritura',async({page,context})=>{
  let writes=0;await transport(context,'system_admin',async({resource,body,data,reply})=>{
    if(resource==='manage_account'){writes++;data.profiles.find(row=>row.id===body.p_user).state=body.p_state;await reply(null);return true;}
  });
  let valid=false;await context.route('**/api/auth/mfa-verify',route=>route.fulfill({status:valid?200:400,contentType:'application/json',body:JSON.stringify(valid?{data:tokens}:{error:'Código inválido de prueba'})}));
  await login(page);await nav(page,'Usuarios');await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();
  await page.locator('select[name=state]').selectOption('suspended');await page.getByRole('button',{name:'Guardar estado',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'Cancelar',exact:true}).click();expect(writes).toBe(0);
  await page.getByRole('button',{name:'Guardar estado',exact:true}).click();await page.locator('input[name=code]').fill('123456');await page.getByRole('button',{name:'Verificar y suspender',exact:true}).click();await expect(page.getByRole('dialog').getByRole('alert')).toContainText('no se pudo verificar');expect(writes).toBe(0);
  valid=true;await page.locator('input[name=code]').fill('654321');await page.getByRole('button',{name:'Verificar y suspender',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.locator('select[name=state]')).toHaveValue('suspended');expect(writes).toBe(1);
});

test('una acción incierta conserva su clave; tras éxito, otra acción igual usa una nueva',async({page,context})=>{
  const keys=[];let fail=true;
  await transport(context,'student',async({resource,body,request,data,actor,reply})=>{
    if(resource==='add_comment'){
      keys.push(request.headers()['idempotency-key']);
      if(fail){await reply('Respuesta incierta controlada',503);return true;}
      data.comments.push({id:`comment-${keys.length}`,submission_id:body.p_submission,author_id:actor,body:body.p_body,created_at:new Date().toISOString()});await reply(`comment-${keys.length}`);return true;
    }
  });
  await login(page);await nav(page,'Mis tareas');await page.locator('tbody tr').first().getByRole('button',{name:'Abrir tarea',exact:true}).click();
  const input=page.locator('textarea[name=comment]');const submit=page.getByRole('button',{name:'Enviar comentario',exact:true});
  await input.fill('Comentario repetido para comprobar recibos.');await submit.click();await expect(page.locator('.message-error').first()).toBeVisible();await expect(input).toHaveValue('Comentario repetido para comprobar recibos.');
  fail=false;await submit.click();await expect(input).toHaveValue('');expect(keys[0]).toBeTruthy();expect(keys[1]).toBe(keys[0]);
  await input.fill('Comentario repetido para comprobar recibos.');await submit.click();await expect(input).toHaveValue('');expect(keys).toHaveLength(3);expect(keys[2]).not.toBe(keys[1]);
});

test('invitación: enlace limpio, claves distintas rechazadas y creación de contraseña',async({page,context})=>{
  await transport(context,'student');let changes=0;
  await context.route('**/api/auth/password',route=>{changes++;return route.fulfill({status:200,contentType:'application/json',body:'{"data":null}'});});
  await context.route('**/api/auth/mfa-list',route=>route.fulfill({status:200,contentType:'application/json',body:'{"data":[]}'}));
  await page.goto('/auth/confirmar#token_hash=controlled-test-hash&type=invite');await expect(page).toHaveURL(/\/auth\/confirmar$/);
  await page.locator('[name=password]').fill('Controlled-local-123!');await page.locator('[name=confirm]').fill('Different-local-123!');await page.getByRole('button',{name:'Guardar y continuar',exact:true}).click();await expect(page.locator('.message-error')).toContainText('no coinciden');expect(changes).toBe(0);
  await page.locator('[name=confirm]').fill('Controlled-local-123!');await page.getByRole('button',{name:'Guardar y continuar',exact:true}).click();await expect(page).toHaveURL(/\/campus$/);expect(changes).toBe(1);
});

test('un fallo de carga no inventa un esquema vacío; Actualizar recupera la edición',async({page,context})=>{
  const {data}=await transport(context,'academic_admin');let fail=true;
  await context.route('**/api/backend/categories?*',route=>route.fulfill({status:fail?503:200,contentType:'application/json',body:JSON.stringify(fail?{error:'Fallo controlado de lectura'}:{data:data.categories})}));
  await login(page);await nav(page,'Gestión académica');await expect(page.getByText('No se pudo cargar el esquema de evaluación. Actualiza la información antes de editarlo.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Guardar evaluación',exact:true})).toHaveCount(0);
  fail=false;await page.getByRole('button',{name:'Actualizar',exact:true}).click();await expect(page.getByRole('button',{name:'Guardar evaluación',exact:true})).toBeVisible();await expect(page.getByText('No se pudo cargar el esquema de evaluación. Actualiza la información antes de editarlo.',{exact:true})).toHaveCount(0);
});
