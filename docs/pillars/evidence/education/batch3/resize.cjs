const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'../../../../..');
const results={startedUtc:new Date().toISOString(),transitions:[],errors:[]};
async function hashes(){const out={};for(const n of ['src/main.ts','src/style.css','src/catalogue.ts','src/conditions.ts','public/models/right-lower-leg.glb'])out[n]=createHash('sha256').update(await fs.readFile(path.join(root,n))).digest('hex');return out;}
async function state(page){return page.evaluate(()=>{const a=document.activeElement,r=a.getBoundingClientRect(),d=document.querySelector('#detail');return {viewport:{width:innerWidth,height:innerHeight},focus:{tag:a.tagName,id:a.id,name:a.getAttribute('aria-label')??a.textContent.trim().slice(0,70),inert:!!a.closest('[inert]'),visible:r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0},condition:document.querySelector('.condition-chip[aria-pressed="true"]')?.dataset.id,title:d.querySelector('h2')?.textContent,clinical:document.querySelector('#clinical-tab').getAttribute('aria-selected'),scroll:d.scrollTop,workspace:document.querySelector('.workspace').className};});}
(async()=>{
 const prior=JSON.parse(await fs.readFile(path.join(__dirname,'results.json'),'utf8'));results.hashesBefore=await hashes();assert.deepEqual(results.hashesBefore,prior.hashesAfter);results.matchesSixJourneyNineTeachingRun=true;
 const {createServer}=await import('../../../../../node_modules/vite/dist/node/index.js');const temp=path.join(root,'output/pillars/education');process.env.TEMP=temp;process.env.TMP=temp;
 const server=await createServer({root,configFile:false,cacheDir:path.join(temp,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});let browser;
 try{
  await server.listen();browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});results.browser=browser.version();
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});page.on('pageerror',e=>results.errors.push(String(e)));page.on('console',e=>{if(e.type()==='error')results.errors.push(e.text());});page.on('requestfailed',r=>results.errors.push(r.url()+': '+r.failure()?.errorText));
  await page.goto('http://127.0.0.1:5175/',{waitUntil:'domcontentloaded'});await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
  async function snap(name,image=false){await fs.writeFile(path.join(__dirname,`resize-${name}.yml`),await page.locator('body').ariaSnapshot());if(image)await page.screenshot({path:path.join(__dirname,`resize-${name}.png`)});}
  await snap('loaded');await page.keyboard.press('/');await page.getByRole('searchbox',{name:'Search structures'}).fill('plantar aponeurosis');await snap('result');await page.getByRole('button',{name:'Plantar aponeurosis',exact:true}).click();await snap('structure');await page.locator('#detail').getByRole('button',{name:'Plantar fasciitis',exact:true}).click();await snap('notes');
  async function resize(name,viewport,expectedFocus,image=false){
   const before=await state(page);await page.setViewportSize(viewport);await page.waitForTimeout(300);await snap(name,image);const after=await state(page);
   results.transitions.push({name,before,after});assert.notEqual(after.focus.tag,'BODY',name+' body focus');assert.ok(after.focus.visible&&!after.focus.inert,name+' hidden/inert focus');assert.equal(after.condition,'plantar_fasciopathy');assert.equal(after.title,'Plantar fasciitis / fasciopathy');assert.equal(after.clinical,'true');
   if(expectedFocus.id)assert.equal(after.focus.id,expectedFocus.id,name);if(expectedFocus.tag)assert.equal(after.focus.tag,expectedFocus.tag,name);if(expectedFocus.name)assert.equal(after.focus.name,expectedFocus.name,name);
  }
  // Header control disappears on desktop while the retained case remains available.
  await page.locator('header').getByRole('button',{name:'Close details',exact:true}).focus();
  await resize('header-to-desktop',{width:1440,height:900},{tag:'CANVAS'},true);
  // A desktop Search field disappears on phone: focus must move to its visible opener.
  await page.keyboard.press('/');await resize('search-to-phone',{width:390,height:844},{name:'Open anatomy panel'},true);
  await page.getByRole('button',{name:'Open anatomy panel',exact:true}).click();await snap('phone-search');
  await resize('search-to-tablet',{width:768,height:1024},{id:'search'});
  await resize('search-to-desktop',{width:1440,height:900},{id:'search'});
  // A focused detail control disappears when entering the details-overlay breakpoint.
  await page.getByRole('button',{name:'Locate on model',exact:true}).focus();
  await resize('detail-to-tablet',{width:768,height:1024},{name:'Back to clinical notes'},true);
  await page.locator('header').getByRole('button',{name:'Back to clinical notes',exact:true}).click();await snap('tablet-notes');
  await resize('reading-to-phone',{width:390,height:844},{id:'detail'},true);
  await resize('reading-to-desktop',{width:1440,height:900},{id:'detail'});
  assert.equal(results.errors.length,0);
 }finally{await browser?.close();await server.close();results.hashesAfter=await hashes();results.sourceStable=JSON.stringify(results.hashesBefore)===JSON.stringify(results.hashesAfter);results.finishedUtc=new Date().toISOString();await fs.writeFile(path.join(__dirname,'resize-results.json'),JSON.stringify(results,null,2)+'\n');}
 assert.ok(results.sourceStable);console.log(JSON.stringify({transitions:results.transitions.length,sourceStable:results.sourceStable,matchesJourneyRun:results.matchesSixJourneyNineTeachingRun,errors:results.errors}));
})().catch(async e=>{results.failure=String(e);await fs.writeFile(path.join(__dirname,'resize-results.json'),JSON.stringify(results,null,2)+'\n');console.error(e);process.exitCode=1;});
