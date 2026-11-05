// Targeted follow-up on final Engineering main.ts. No full journey-matrix repeat.
const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const root='C:/DEV/Leg',out=path.join(__dirname,'resize-final'),records=[],errors=[];
const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(root+'/'+file)).digest('hex');
(async()=>{
  await fs.mkdir(out,{recursive:true});
  const start={main:await hash('src/main.ts'),css:await hash('src/style.css')};
  if(start.css!=='a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d')throw new Error('CSS freeze changed');
  const prior=JSON.parse(await fs.readFile(path.join(__dirname,'final/states.json'),'utf8')).records;
  const {createServer}=await import('../../../../../node_modules/vite/dist/node/index.js');
  const server=await createServer({root,cacheDir:root+'/output/pillars/visual/batch3-vite-cache',server:{host:'127.0.0.1',port:5174,strictPort:true}});await server.listen();let browser;
  try{
    browser=await chromium.launch({headless:false,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
    const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});const page=await context.newPage();
    page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
    async function check(name,expected){
      await page.waitForTimeout(180);
      const state=await page.evaluate(()=>{
        const e=document.activeElement,r=e.getBoundingClientRect(),c=getComputedStyle(e),back=document.querySelector('.return-to-notes'),br=back.getBoundingClientRect(),viewport=document.querySelector('#viewport').getBoundingClientRect();
        return {width:innerWidth,height:innerHeight,active:{tag:e.tagName,id:e.id,action:e.getAttribute('data-action'),outline:c.outline,box:r.toJSON(),inert:!!e.closest('[inert]')},workspace:document.querySelector('.workspace').className,documentWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,returnHidden:back.hidden,returnBox:br.toJSON(),returnDisplay:getComputedStyle(back).display,viewport:viewport.toJSON()};
      });
      if(state.active.tag==='BODY'||state.active.inert||state.active.box.width<=0||state.active.box.height<=0)throw new Error('Invisible/body focus '+name);
      if(state.documentWidth>state.clientWidth+1)throw new Error('Horizontal overflow '+name);
      if(expected==='canvas'&&state.active.tag!=='CANVAS')throw new Error('Expected canvas '+name);
      if(expected==='left'&&state.active.action!=='left-panel')throw new Error('Expected anatomy opener '+name);
      if(expected==='right'&&state.active.action!=='right-panel')throw new Error('Expected notes opener '+name);
      if(expected==='detail'&&state.active.id!=='detail')throw new Error('Expected detail '+name);
      if(!state.active.outline.includes('solid 2px'))throw new Error('Focus outline absent '+name);
      records.push({name,...state});await page.screenshot({path:path.join(out,name+'.png')});console.log(JSON.stringify({name,active:state.active.tag+'#'+state.active.id,action:state.active.action}));return state;
    }
    await page.goto('http://127.0.0.1:5174/',{waitUntil:'domcontentloaded',timeout:45000});await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
    const fontsReady=await page.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),15000))]));await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
    await page.keyboard.press('/');
    await page.setViewportSize({width:700,height:900});await check('01-search-hidden-at-700','left');
    await page.setViewportSize({width:701,height:900});await check('02-anatomy-toggle-hidden-at-701','canvas');
    await page.setViewportSize({width:1000,height:900});await page.locator('#condition-chips [data-id="achilles_mid"]').focus();await page.keyboard.press('Enter');
    await check('03-narrow-notes-open-at-1000','detail');
    await page.setViewportSize({width:1001,height:900});await check('04-notes-fixed-at-1001','detail');
    await page.setViewportSize({width:1000,height:900});await check('05-notes-hidden-at-1000','right');
    await page.setViewportSize({width:1001,height:900});await check('06-details-toggle-hidden-at-1001','canvas');
    const layoutComparisons=[];
    for(const [width,height] of [[320,740],[768,1024]]){
      await page.setViewportSize({width,height});
      if(width===320){await page.locator('[data-action="right-panel"]').focus();await page.keyboard.press('Enter');await page.getByRole('button',{name:'Locate on model',exact:false}).focus();await page.keyboard.press('Enter');await page.waitForTimeout(850);}
      const state=await check(`${width}-return-layout`,'canvas');
      const old=prior.find(x=>x.name===`${width}-keyboard-05-locate`);
      const differences=['x','y','width','height'].filter(k=>Math.abs(state.returnBox[k]-old.returnButton[k])>.5);
      if(state.returnHidden||differences.length)throw new Error(`Return layout differs at ${width}: ${differences}`);
      layoutComparisons.push({width,differences,old:old.returnButton,current:state.returnBox});
    }
    const end={main:await hash('src/main.ts'),css:await hash('src/style.css')};if(JSON.stringify(start)!==JSON.stringify(end))throw new Error('Files changed during targeted check');
    const result={browser:browser.version(),fontsReady,checks:records.length,records,layoutComparisons,startHashes:start,endHashes:end,errors};
    await fs.writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2));if(errors.length)throw new Error('Browser error');
  }finally{if(browser)await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
