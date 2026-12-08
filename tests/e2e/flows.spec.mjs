import { URL } from 'node:url';
import { test, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
const base='http://127.0.0.1:3001';
async function preview(page,role){await page.goto(base+'/vista-previa?rol='+role);await page.locator('.portal-sidebar').waitFor();}
async function nav(page,label){await page.locator('.portal-sidebar').getByRole('button',{name:label,exact:true}).click();}
test.beforeEach(async({context,page})=>{
 await context.route('**/*',route=>new URL(route.request().url()).origin===base&&!new URL(route.request().url()).pathname.startsWith('/api/')?route.continue():route.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('close',()=>assert.deepEqual(errors,[],'Sin excepciones de JavaScript'));
});
test('Preferencias, programas, misión, FAQ y navegación móvil',async({page})=>{
 await page.goto(base);await page.getByRole('button',{name:'Nuestra visión',exact:true}).click();await expect(page.getByRole('heading',{name:'Una comunidad conectada por el aprendizaje.'})).toBeVisible();
 await page.getByRole('button',{name:'Pausar movimiento'}).click();await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
 await page.getByLabel('Elegir programa').selectOption('redes');await expect(page.locator('.program-explorer').getByRole('link')).toHaveAttribute('href','/programas/redes');
 await page.locator('.faq-list summary').first().click();await expect(page.locator('.faq-list details').first()).toHaveAttribute('open','');
 await page.getByRole('button',{name:'EN',exact:true}).first().click();await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption('dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.locator('.program-explorer').getByRole('link').click();await expect(page.getByRole('heading',{level:1})).toContainText('Networks');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','en');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Open navigation'}).click();await expect(page.locator('#public-navigation')).toBeVisible();await page.locator('#public-navigation a').first().click();await expect(page.locator('#public-navigation')).not.toBeVisible();
});
test('Solicitar información conserva el programa seleccionado',async({page})=>{await page.goto(base+'/programas/redes');await page.getByRole('link',{name:'Solicitar información',exact:true}).click();await expect(page.locator('.contact-form select[name=program]')).toHaveValue('redes');});
test('Contacto: validación, error sin pérdida y confirmación',async({page,context:ctx})=>{
 await page.goto(base+'/#contacto');const form=page.locator('.contact-form');let calls=0;let fail=true;
 await ctx.route('**/api/contact',route=>{calls++;return route.fulfill({status:fail?503:200,contentType:'application/json',body:JSON.stringify(fail?{error:'Unavailable'}:{data:{received:true}})});});
 await form.locator('[name=name]').fill('Consulta de revisión');await form.locator('[name=email]').fill('consulta@example.invalid');await form.locator('[name=message]').fill('Quiero conocer el contenido del programa.');await form.getByRole('button',{name:'Enviar mi pregunta'}).click();assert.equal(calls,0);
 await form.locator('[name=consent]').check();await form.getByRole('button',{name:'Enviar mi pregunta'}).click();await expect(form.getByRole('alert')).toBeVisible();await expect(form.locator('[name=name]')).toHaveValue('Consulta de revisión');
 fail=false;await form.getByRole('button',{name:'Enviar mi pregunta'}).click();await expect(form.getByRole('status')).toContainText('Solicitud recibida');await expect(form.locator('[name=name]')).toHaveValue('');assert.equal(calls,2);
});
test('Acceso: mostrar clave y recuperación sin enviar correo',async({page,context:ctx})=>{
 await page.goto(base+'/acceso');await page.getByRole('button',{name:'Mostrar',exact:true}).click();await expect(page.locator('[name=password]')).toHaveAttribute('type','text');await page.getByRole('button',{name:'Ocultar',exact:true}).click();await expect(page.locator('[name=password]')).toHaveAttribute('type','password');
 await page.getByRole('link',{name:'Olvidé mi contraseña'}).click();await ctx.route('**/api/auth/recover',route=>route.fulfill({status:200,contentType:'application/json',body:'{"data":null}'}));await page.locator('[name=email]').fill('control@example.invalid');await page.getByRole('button',{name:'Enviar instrucciones',exact:true}).click();await expect(page.getByRole('status')).toContainText('Si tu cuenta permite recuperación');await page.getByRole('link',{name:'Volver al acceso',exact:true}).click();await expect(page).toHaveURL(/\/acceso$/);
});
test('Estudiante: adjunto, entrega única, descarga y comentario',async({page})=>{
 await preview(page,'student');await nav(page,'Mis tareas');const rows=page.locator('tbody tr').filter({hasText:'Sin entregar'});assert(await rows.count()>0);const row=rows.first();await row.getByRole('button',{name:'Abrir tarea'}).click();
 await page.locator('textarea[name=body]').fill('Respuesta de auditoría con evidencia.');await page.locator('input[name=files]').setInputFiles({name:'evidencia-auditoria.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%%EOF')});await page.getByRole('button',{name:'Confirmar entrega',exact:true}).click();
 await expect(page.getByText('Respuesta de auditoría con evidencia.',{exact:true})).toBeVisible();await expect(page.locator('input[name=files]')).toHaveCount(0);await expect(page.getByText(/pide a tu docente que autorice un reemplazo/)).toBeVisible();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'evidencia-auditoria.pdf',exact:true}).click();assert.equal((await download).suggestedFilename(),'evidencia-auditoria.pdf');
 await page.locator('textarea[name=comment]').fill('Comentario único de revisión.');await page.getByRole('button',{name:'Enviar comentario',exact:true}).click();await expect(page.getByText('Comentario único de revisión.',{exact:true})).toBeVisible();await expect(page.locator('[name=english]')).toHaveCount(0);
});
test('Docente: calificar, criterios y reemplazo',async({page})=>{
 await preview(page,'teacher');await nav(page,'Entregas');await page.locator('tbody tr').filter({hasText:/[1-9]\d* por revisar/}).first().getByRole('button',{name:'Revisar',exact:true}).click();await page.locator('.list-row').filter({hasText:'Por revisar'}).first().click();
 await page.locator('[name=grade]').fill('4.2');await page.locator('[name=reason]').fill('Motivo de evaluación de auditoría.');await page.getByRole('button',{name:'Guardar calificación'}).click();await page.getByText('Historial de calificaciones',{exact:false}).click();await expect(page.getByText(/→ 4.2/)).toBeVisible();
 await page.getByRole('button',{name:'Autorizar un reemplazo',exact:true}).click();await expect(page.getByRole('button',{name:'Reemplazo ya autorizado'})).toBeDisabled();
 await page.getByText('Editar criterios',{exact:true}).click();await page.locator('textarea[name=criteria]').fill('Claridad del análisis\nUso de evidencias');await page.getByRole('button',{name:'Guardar criterios'}).click();await expect(page.getByText('Claridad del análisis',{exact:true})).toBeVisible();
});
test('Docente: publicar actividad dirigida y filtros',async({page})=>{
 await preview(page,'teacher');await page.getByRole('button',{name:'Nueva tarea',exact:true}).click();await page.locator('input[name=title]').fill('Actividad de auditoría');await page.locator('textarea[name=description]').fill('Desarrolla la actividad de revisión local.');await page.locator('input[name=due]').fill('2030-01-01T12:00');await page.locator('.check-list input[type=checkbox]').first().check();await page.locator('select[name=category]').selectOption({label:'Tareas'});
 await page.getByLabel('Asignar solo a estudiantes seleccionados').check();await page.locator('input[name=students]').first().check();await page.getByRole('button',{name:'Publicar actividad',exact:true}).click();await expect(page.getByRole('heading',{name:'Entregas',exact:true})).toBeVisible();await page.getByLabel('Buscar tarea',{exact:true}).fill('Actividad de auditoría');await expect(page.locator('tbody tr')).toHaveCount(1);
});
test('Perfil y notificaciones del estudiante',async({page})=>{
 await preview(page,'student');await nav(page,'Mi perfil');await page.locator('input[name=address]').fill('Dirección de auditoría local');await page.getByRole('button',{name:'Guardar dirección'}).click();await nav(page,'Mi inicio');await nav(page,'Mi perfil');await expect(page.locator('input[name=address]')).toHaveValue('Dirección de auditoría local');
 await page.locator('input[name=name]').fill('Nombre propuesto de auditoría');await page.locator('textarea[name=reason]').fill('Corrección solicitada en revisión local');await page.getByRole('button',{name:'Enviar solicitud',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Cambio realizado'})).toBeVisible();
 await nav(page,'Notificaciones');const buttons=page.getByRole('button',{name:'Marcar como leída',exact:true});if(await buttons.count()){await buttons.first().click();await expect(page.getByRole('status').filter({hasText:'Cambio realizado'})).toBeVisible();}
 await nav(page,'Seguridad');await page.locator('[name=password]').fill('Auditoria-local-123!');await page.locator('[name=confirm]').fill('Otra-local-123!');await page.getByRole('button',{name:'Actualizar contraseña',exact:true}).click();await expect(page.locator('.message-error')).toContainText('no coinciden');
});
test('Administrativo: estructura, calendario y validación de pesos',async({page})=>{
 await preview(page,'academic_admin');await nav(page,'Gestión académica');await page.locator('form').filter({has:page.getByRole('button',{name:'Guardar',exact:true})}).locator('input[name=name]').fill('Carrera de auditoría');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Cambio realizado'})).toBeVisible();
 await nav(page,'Calendario');await page.locator('input[name=title]').fill('Evento de auditoría');await page.locator('input[name=start]').fill('2030-01-01T10:00');await page.locator('input[name=end]').fill('2030-01-01T11:00');await page.getByRole('button',{name:'Guardar evento',exact:true}).click();await expect(page.getByText('Evento de auditoría',{exact:true})).toBeVisible();
});
test('Administrador: filtros, ficha, permisos e invitación de muestra',async({page})=>{
 await preview(page,'system_admin');await nav(page,'Usuarios');await page.getByRole('combobox',{name:'Filtrar por rol',exact:true}).selectOption('teacher');await expect(page.locator('tbody tr')).toHaveCount(4);await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();await expect(page.getByRole('heading',{name:'Rol de la cuenta',exact:true})).toBeVisible();await page.getByRole('button',{name:'Volver a personas',exact:true}).click();
 await page.getByRole('combobox',{name:'Filtrar por rol',exact:true}).selectOption('academic_admin');await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();assert.equal(await page.locator('.permission-option input').count(),6);
 await page.getByRole('button',{name:'Volver a personas',exact:true}).click();await page.getByRole('button',{name:'Invitar persona',exact:true}).click();await page.locator('input[name=full_name]').fill('Persona de auditoría');await page.locator('input[name=email]').fill('auditoria@example.invalid');await page.getByRole('button',{name:'Iniciar invitación',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Cambio realizado'})).toBeVisible();
});
