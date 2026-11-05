const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const root=path.resolve(__dirname,'../../../../..');
(async()=>{
 const {createServer}=await import('../../../../../node_modules/vite/dist/node/index.js');
 const temp=path.join(root,'output/pillars/education');await fs.mkdir(temp,{recursive:true});process.env.TEMP=temp;process.env.TMP=temp;
 const server=await createServer({root,configFile:false,cacheDir:path.join(temp,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});
 let browser;
 try{
  await server.listen();browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:5175/',{waitUntil:'domcontentloaded'});
  await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
  async function snap(name){const ax=await page.locator('body').ariaSnapshot();await fs.writeFile(path.join(__dirname,`inspect-${name}.yml`),ax);console.log(JSON.stringify({name,ax}));}
  await snap('loaded');
  await page.keyboard.press('/');await snap('search');
  await page.getByRole('searchbox',{name:'Search structures'}).fill('plantar aponeurosis');await snap('foot-result');
  await page.getByRole('button',{name:'Plantar aponeurosis',exact:true}).click();await snap('foot-structure');
  await page.locator('#detail').getByRole('button',{name:'Plantar fasciitis',exact:true}).click();await snap('foot-notes');
  await page.getByRole('button',{name:'Locate on model',exact:true}).click();await snap('located');
  await page.keyboard.press('/');await page.getByRole('searchbox',{name:'Search structures'}).fill('soleus');await snap('calf-result');
  await page.getByRole('button',{name:'Soleus',exact:true}).click();await snap('calf-structure');
  await page.locator('#detail').getByRole('button',{name:'Soleus strain',exact:true}).click();await snap('calf-notes');
 }finally{await browser?.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
