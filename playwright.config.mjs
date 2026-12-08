import { defineConfig } from '@playwright/test';
import process from 'node:process';
export default defineConfig({
 testDir:'./tests/e2e',fullyParallel:false,workers:1,timeout:30000,
 expect:{timeout:5000},outputDir:'work/browser-results',
 reporter:[['list'],['json',{outputFile:'work/full-audit/playwright.json'}]],
 use:{baseURL:'http://127.0.0.1:3001',channel:process.env.PLAYWRIGHT_CHANNEL||'msedge',headless:true,locale:'es-CO',viewport:{width:1440,height:1000},trace:'retain-on-failure',screenshot:'only-on-failure'},
 // Arrancar antes `npm run build` y `npm run start -- --port 3001`.
 // El ejecutor no toma control de un servidor ni de un navegador personales.
});
