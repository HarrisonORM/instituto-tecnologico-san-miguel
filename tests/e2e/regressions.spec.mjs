import { test, expect } from '@playwright/test';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
test.beforeEach(async({context})=>{
  await context.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:3001'&&!new URL(route.request().url()).pathname.startsWith('/api/')?route.continue():route.abort());
});
async function open(page,role,view){await page.goto(`/vista-previa?rol=${role}`);await page.locator('.portal-sidebar').getByRole('button',{name:view,exact:true}).click();}

test('entrega: rechaza vacío y formatos inválidos; acepta solamente un documento',async({page})=>{
  await open(page,'student','Mis tareas');await page.locator('tbody tr').filter({hasText:'Sin entregar'}).first().getByRole('button',{name:'Abrir tarea',exact:true}).click();
  await page.getByRole('button',{name:'Confirmar entrega',exact:true}).click();await expect(page.locator('.message-error')).toContainText(/respuesta|documento/);
  await page.locator('textarea[name=body]').fill('Borrador que debe conservarse.');
  await page.locator('[name=files]').setInputFiles({name:'invalido.exe',mimeType:'application/octet-stream',buffer:Buffer.from('not allowed')});await page.getByRole('button',{name:'Confirmar entrega',exact:true}).click();await expect(page.locator('.message-error')).toBeVisible();await expect(page.locator('textarea[name=body]')).toHaveValue('Borrador que debe conservarse.');
  await page.locator('[name=files]').setInputFiles({name:'vacio.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(0)});await page.getByRole('button',{name:'Confirmar entrega',exact:true}).click();await expect(page.locator('.message-error')).toBeVisible();
  await page.locator('textarea[name=body]').fill('');await page.locator('[name=files]').setInputFiles({name:'solo-documento.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%%EOF')});await page.getByRole('button',{name:'Confirmar entrega',exact:true}).click();await expect(page.getByRole('button',{name:'solo-documento.pdf',exact:true})).toBeVisible();await expect(page.locator('[name=files]')).toHaveCount(0);
});

test('evaluación: carga pesos guardados y valida el total; calendario valida las fechas',async({page})=>{
  await open(page,'academic_admin','Gestión académica');
  const assessment=page.locator('form').filter({has:page.getByRole('button',{name:'Guardar evaluación',exact:true})});
  await expect(assessment.getByRole('spinbutton').nth(0)).toHaveValue('50');await expect(assessment.getByRole('spinbutton').nth(1)).toHaveValue('50');
  await assessment.getByRole('spinbutton').nth(0).fill('59');await assessment.getByRole('button',{name:'Guardar evaluación',exact:true}).click();await expect(assessment.getByRole('alert')).toContainText('100');
  await assessment.getByRole('spinbutton').nth(0).fill('60');await assessment.getByRole('spinbutton').nth(1).fill('40');await assessment.getByRole('button',{name:'Guardar evaluación',exact:true}).click();
  await page.locator('.portal-sidebar').getByRole('button',{name:'Mi inicio',exact:true}).click();await page.locator('.portal-sidebar').getByRole('button',{name:'Gestión académica',exact:true}).click();await expect(assessment.getByRole('spinbutton').nth(0)).toHaveValue('60');await expect(assessment.getByRole('spinbutton').nth(1)).toHaveValue('40');
  await page.locator('select[name=subject]').selectOption('s2');await expect(assessment.getByRole('spinbutton').nth(0)).toHaveValue('50');
  await page.locator('.portal-sidebar').getByRole('button',{name:'Calendario',exact:true}).click();await page.locator('[name=title]').fill('Evento con fechas por corregir');await page.locator('[name=start]').fill('2030-01-02T10:00');await page.locator('[name=end]').fill('2030-01-01T10:00');await page.getByRole('button',{name:'Guardar evento',exact:true}).click();await expect(page.locator('.message-error')).toContainText('posterior');await expect(page.locator('[name=title]')).toHaveValue('Evento con fechas por corregir');
});

test('notas individuales conservan dos decimales y el promedio tiene pendientes separados',async({page})=>{
  await open(page,'teacher','Entregas');await page.locator('tbody tr').filter({hasText:/[1-9]\d* por revisar/}).first().getByRole('button',{name:'Revisar',exact:true}).click();await page.locator('.list-row').filter({hasText:'Por revisar'}).first().click();
  await page.locator('[name=grade]').fill('2.95');await page.locator('[name=reason]').fill('Precisión individual conservada.');await page.getByRole('button',{name:'Guardar calificación',exact:true}).click();await page.getByText('Historial de calificaciones',{exact:false}).click();await expect(page.getByText(/→ 2.95/)).toBeVisible();
  await open(page,'student','Calificaciones');await expect(page.getByText(/calificadas|calificada/).first()).toBeVisible();await expect(page.getByText(/pendiente/).first()).toBeVisible();
});

test('personas: un solo rol y permisos independientes solo para el administrativo',async({page})=>{
  await open(page,'system_admin','Usuarios');const filter=page.getByRole('combobox',{name:'Filtrar por rol',exact:true});
  await filter.selectOption('student');await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();await expect(page.locator('.permission-option')).toHaveCount(0);
  await expect(page.getByRole('combobox',{name:'Rol único',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Volver a personas',exact:true}).click();await filter.selectOption('teacher');await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();await page.getByRole('combobox',{name:'Rol único',exact:true}).selectOption('student');await page.getByRole('button',{name:'Guardar rol',exact:true}).click();await expect(page.getByRole('heading',{name:'Funciones del estudiante',exact:true})).toBeVisible();await expect(page.locator('.permission-option')).toHaveCount(0);
  await page.getByRole('button',{name:'Volver a personas',exact:true}).click();await filter.selectOption('academic_admin');await page.locator('tbody tr').first().getByRole('button',{name:'Gestionar',exact:true}).click();
  const choices=page.locator('.permission-option input');await expect(choices).toHaveCount(6);await choices.nth(0).uncheck();await choices.nth(2).uncheck();await page.getByRole('button',{name:'Guardar permisos',exact:true}).click();await expect(choices.nth(0)).not.toBeChecked();await expect(choices.nth(1)).toBeChecked();await expect(choices.nth(2)).not.toBeChecked();
});

test('las notificaciones se marcan solo para la persona actual',async({page})=>{
  await open(page,'student','Notificaciones');await page.getByRole('button',{name:'Marcar todas como leídas',exact:true}).click();await expect(page.locator('.notification-unread')).toHaveCount(0);
  await page.getByRole('link',{name:'Instituto Tecnológico de San Miguel — inicio',exact:true}).click();await page.getByRole('link',{name:'Explorar los paneles de muestra',exact:true}).click();await page.locator('.role-options a').filter({hasText:'Docente'}).click();await page.locator('.portal-sidebar').getByRole('button',{name:'Notificaciones',exact:true}).click();await expect(page.locator('.notification-unread')).toHaveCount(1);
});

test('actualizar estructura no ofrece retirar períodos que deben cerrarse',async({page})=>{
  await open(page,'academic_admin','Gestión académica');await page.getByRole('combobox',{name:'Tipo de registro',exact:true}).selectOption('period');await page.getByRole('combobox',{name:'Registro',exact:true}).selectOption('period1');await expect(page.getByRole('button',{name:'Retirar registro',exact:true})).toHaveCount(0);await expect(page.getByText('Los períodos se cierran desde Cierre de período, después de revisar las entregas pendientes.',{exact:true})).toBeVisible();
});
