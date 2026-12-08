import { test, expect } from '@playwright/test';
import { URL } from 'node:url';

const paths = ['/', '/acceso', '/olvide-contrasena', '/auth/confirmar', '/privacidad', '/campus', '/vista-previa', ...['software','redes','auxiliar-contable','auxiliar-administrativo','equipos-biomedicos'].map(slug => `/programas/${slug}`), '/ruta-que-no-existe'];
for (const width of [1440, 390]) test(`rutas y todos los menús a ${width}px`, async ({page,context}) => {
  test.setTimeout(120000);
  await page.setViewportSize({width,height:1000});
  await context.route('**/*', route => new URL(route.request().url()).origin === 'http://127.0.0.1:3001' && !new URL(route.request().url()).pathname.startsWith('/api/') ? route.continue() : route.abort());
  const errors=[];page.on('pageerror', error => errors.push(error.message));
  async function check() {
    expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth + 2)).toBe(true);
    for (const button of await page.locator('button:visible').all()) expect((await button.getAttribute('aria-label')) || (await button.textContent())?.trim()).toBeTruthy();
  }
  for (const path of paths) {await page.goto(path);await check();}
  for (const role of ['student','teacher','academic_admin','system_admin']) {
    await page.goto(`/vista-previa?rol=${role}`);
    for (const label of await page.locator('.portal-sidebar>button').allTextContents()) {
      await page.locator('.portal-sidebar>button').filter({hasText:label}).click();await check();
    }
  }
  expect(errors).toEqual([]);
});

test('todos los enlaces públicos resuelven y sus anclas existen',async({page,context})=>{
  await context.route('**/api/**',route=>route.abort());
  await page.goto('/');
  const links=await page.locator('a[href]').evaluateAll(items=>[...new Set(items.map(item=>item.getAttribute('href')))]);
  for(const href of links){
    const target=new URL(href,'http://127.0.0.1:3001');
    if(target.origin!=='http://127.0.0.1:3001')continue;
    const response=await page.goto(target.href);if(response)expect(response.status()).toBe(200);
    if(target.hash)await expect(page.locator(target.hash)).toHaveCount(1);
  }
});
