const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../../../../..'),results=[],errors=[];
let server,browser;
(async()=>{const {createServer}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href);
server=await createServer({root,cacheDir:path.join(root,'output/pillars/engineering/batch3-vite-cache'),server:{host:'127.0.0.1',port:5177,strictPort:true}});
try{await server.listen();browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
for(const [width,height] of [[320,740],[390,844],[768,1024],[1440,900]]){
const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'}),page=await context.newPage();
page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:5177/',{waitUntil:'domcontentloaded',timeout:60000});await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
await fs.writeFile(path.join(__dirname,`before-${width}.yml`),await page.locator('body').ariaSnapshot());
const state=()=>page.evaluate(()=>({classes:document.querySelector('.workspace').className,focus:document.activeElement.outerHTML.slice(0,350),clinical:document.querySelector('.condition-chip[aria-pressed="true"]')?.dataset.id??null,detailTitle:document.querySelector('#detail h2')?.textContent,searchVisible:!!document.querySelector('#search').getClientRects().length,header:[...document.querySelectorAll('.mobile-toggle')].map(b=>({label:b.getAttribute('aria-label'),expanded:b.getAttribute('aria-expanded'),controls:b.getAttribute('aria-controls')}))}));
await page.keyboard.press('/');const search=await state();
if(width<=700){await page.locator('[data-action="left-panel"]').click();}
await page.locator('#search').fill('tibia');await page.locator('#tree .part-select[data-id="tibia"]').click();const selected=await state();
if(width<=700)await page.locator('[data-action="left-panel"]').click();
await page.locator('.condition-chip[data-id="soleus_strain"]').click();const condition=await state();
await fs.writeFile(path.join(__dirname,`before-${width}-clinical.yml`),await page.locator('body').ariaSnapshot());
await page.getByRole('button',{name:'Locate on model'}).click();const located=await state();
await page.screenshot({path:path.join(__dirname,`before-${width}-locate.png`)});
await page.keyboard.press('Escape');const escaped=await state();
results.push({width,height,search,selected,condition,located,escaped});console.log('Captured baseline',width);await context.close();
}
}finally{await fs.writeFile(path.join(__dirname,'baseline.json'),JSON.stringify({timestamp:new Date().toISOString(),browser:browser?.version(),results,errors},null,2));await browser?.close();await server?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
