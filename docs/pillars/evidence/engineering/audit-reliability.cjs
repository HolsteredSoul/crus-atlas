const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const out = __dirname;
const url = 'http://127.0.0.1:5177/';
const records = [], errors = [];
let browser;
async function save() {
  await fs.writeFile(path.join(out, 'reliability-results.json'), JSON.stringify({
    environment: {date:'2026-11-05', os:os.version(), release:os.release(), cpu:os.cpus()[0]?.model, logicalCpus:os.cpus().length, memoryGiB:os.totalmem()/2**30, node:process.version, browser:browser?.version(), headless:true, server:url, notes:'Local development server; concurrent other project chats and desktop apps; no throttling.'},records, errors},null,2));
}
async function ready(page) {
  await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
  await page.evaluate(()=>document.fonts.ready);
}
async function captureViewer(page) {
  await page.evaluate(async()=>{
    const loaded=performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname==='/src/viewer.ts').at(-1);
    if(!loaded)throw new Error('Loaded viewer module URL unavailable');
    const {AtlasViewer}=await import(loaded.name);const original=AtlasViewer.prototype.select;
    AtlasViewer.prototype.select=function(...args){window.engineeringViewer=this;AtlasViewer.prototype.select=original;return original.apply(this,args);};
  });
  await page.getByRole('button',{name:'Tibia',exact:true}).click();
}
async function record(page,name,extra={}){
  const data=await page.evaluate(()=>{
    const a=document.activeElement,v=window.engineeringViewer;
    const f=a?.getBoundingClientRect();const top=f&&document.elementFromPoint(f.x+f.width/2,f.y+f.height/2);
    return {focus:{tag:a?.tagName,id:a?.id,action:a?.dataset?.action,name:a?.getAttribute('aria-label'),visibleAtCenter:!!top&&(a===top||a?.contains(top)),hasDocumentFocus:document.hasFocus()},workspace:document.querySelector('.workspace')?.className,
    badge:document.querySelector('#model-badge')?.textContent,status:document.querySelector('#render-status')?.textContent,error:{hidden:document.querySelector('#viewer-error')?.hidden,text:document.querySelector('#viewer-error')?.textContent},toast:{hidden:document.querySelector('#toast')?.hidden,text:document.querySelector('#toast')?.textContent},detail:document.querySelector('#detail h2')?.textContent,
    viewer:v?{reduced:v.reduced,camera:v.camera.position.toArray(),target:v.controls.target.toArray(),clipEnabled:v.cutEnabled,clipHeight:v.plane.constant,stats:v.stats}:null,
    viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},toggles:[...document.querySelectorAll('.mobile-toggle')].map(e=>({action:e.dataset.action,expanded:e.getAttribute('aria-expanded'),controls:e.getAttribute('aria-controls')}))};
  });
  records.push({name,...data,...extra});await save();console.log(name);
}
async function snap(page,name){await fs.writeFile(path.join(out,'browser',name+'.yml'),await page.locator('body').ariaSnapshot());await page.screenshot({path:path.join(out,'browser',name+'.png')});}
function watch(page,label){page.on('pageerror',e=>errors.push({label,kind:'pageerror',message:String(e)}));page.on('console',m=>{if(m.type()==='error')errors.push({label,kind:'console',message:m.text()})});page.on('requestfailed',r=>errors.push({label,kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));}
(async()=>{
  browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
  try {
    const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
    const page=await context.newPage();watch(page,'main');
    await page.addInitScript(()=>{
      window.engLongTasks=[];new PerformanceObserver(list=>window.engLongTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});
    });
    await page.goto(url);await ready(page);
    await record(page,'fresh context load',{timing:await page.evaluate(()=>({readyObservedMs:performance.now(),navigation:performance.getEntriesByType('navigation').map(e=>e.toJSON()),longTasks:window.engLongTasks,model:performance.getEntriesByType('resource').filter(e=>e.name.includes('.glb')).map(e=>e.toJSON())}))});
    await fs.writeFile(path.join(out,'browser','reliability-initial.yml'),await page.locator('body').ariaSnapshot());
    await captureViewer(page);
    await page.waitForTimeout(1500);
    const gpu=await page.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');const ext=gl.getExtension('WEBGL_debug_renderer_info');return {vendor:gl.getParameter(gl.VENDOR),renderer:gl.getParameter(gl.RENDERER),unmaskedVendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null,unmaskedRenderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory,canvas:[gl.drawingBufferWidth,gl.drawingBufferHeight]};});
    async function sample(name,actions){
      await page.evaluate(()=>{const v=window.engineeringViewer;window.engSample={frames:[],renders:[],start:performance.now(),original:v.composer.render};v.composer.render=function(...args){const t=performance.now();const result=window.engSample.original.apply(this,args);window.engSample.renders.push({start:t,duration:performance.now()-t});return result;};const tick=t=>{if(!window.engSample.active)return;window.engSample.frames.push(t);requestAnimationFrame(tick);};window.engSample.active=true;requestAnimationFrame(tick);});
      await actions();
      const value=await page.evaluate(()=>{const s=window.engSample;s.active=false;window.engineeringViewer.composer.render=s.original;const intervals=s.frames.slice(1).map((t,i)=>t-s.frames[i]).sort((a,b)=>a-b);const durations=s.renders.map(r=>r.duration).sort((a,b)=>a-b);const q=(a,p)=>a[Math.min(a.length-1,Math.floor(a.length*p))]??null;return {elapsedMs:performance.now()-s.start,rafIntervals:intervals.length,rafMedianMs:q(intervals,.5),rafP95Ms:q(intervals,.95),rafOver33ms:intervals.filter(x=>x>33.34).length,composerCalls:s.renders.length,composerMedianCpuMs:q(durations,.5),composerP95CpuMs:q(durations,.95),longTasks:window.engLongTasks.filter(t=>t.start>=s.start)};});
      records.push({name,gpu,...value});await save();console.log(name);
    }
    await sample('performance idle selected Tibia, 3 seconds',()=>page.waitForTimeout(3000));
    await sample('performance four preset transitions with selected Tibia',async()=>{for(const name of ['Sole','Anterior','Posterior','Medial']){await page.getByRole('button',{name,exact:true}).filter({hasNot:page.locator('svg')}).last().click();await page.waitForTimeout(1000);}});
    // Live preference change must be checked separately from preference at startup.
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.getByRole('button',{name:'Sole',exact:true}).click();await page.waitForTimeout(50);
    await record(page,'reduced motion changed while open, 50ms');
    await page.waitForTimeout(850);await record(page,'reduced motion changed while open, settled');
    await page.reload();await ready(page);await captureViewer(page);
    await page.getByRole('button',{name:'Sole',exact:true}).click();await page.waitForTimeout(50);await record(page,'reduced motion at initialization, 50ms');
    await page.getByRole('slider',{name:'Explode amount',exact:true}).focus();await page.keyboard.press('End');await page.waitForTimeout(50);await record(page,'reduced motion explosion 50ms',{maxRemaining:await page.evaluate(()=>{const v=window.engineeringViewer;return [...v.pieces.values()].filter(p=>p.mesh.visible).slice(0,2).map(p=>p.mesh.position.toArray());})});
    await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
    await page.setViewportSize({width:390,height:844});
    await fs.writeFile(path.join(out,'browser','mobile-initial.yml'),await page.locator('body').ariaSnapshot());
    await page.getByRole('button',{name:'Toggle anatomy panel',exact:true}).click();
    await record(page,'mobile anatomy panel opened');
    await page.getByRole('button',{name:'Tibia',exact:true}).focus();await page.keyboard.press('Enter');
    await record(page,'mobile keyboard selects Tibia');await snap(page,'mobile-selection');
    await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
    await record(page,'mobile details opened');
    await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
    await page.getByRole('button',{name:'Plantar fasciitis',exact:true}).focus();await page.keyboard.press('Enter');
    await record(page,'mobile clinical opens drawer, focus remains behind it');await snap(page,'mobile-clinical-focus');
    await page.keyboard.press('Tab');await record(page,'mobile Tab from obscured clinical chip');
    await page.getByRole('button',{name:'Locate on model',exact:false}).click();await record(page,'mobile locate leaves drawer covering model');
    await page.keyboard.press('Escape');await record(page,'mobile Escape clears condition but does not dismiss panel');
    await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
    await page.keyboard.press('/');await record(page,'mobile slash cannot focus hidden search');
    await page.setViewportSize({width:1440,height:1000});
    await page.reload();await ready(page);await captureViewer(page);
    await page.getByRole('button',{name:'Help and model information',exact:true}).focus();await page.keyboard.press('h');
    await record(page,'global H works while Help button focused',{hiddenTibia:await page.evaluate(()=>window.engineeringViewer.hidden.has('tibia'))});
    await page.getByRole('checkbox',{name:'Enable clipping plane'}).check();
    await page.getByRole('slider',{name:'Clipping height in millimetres'}).focus();await page.keyboard.press('End');
    await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
    await record(page,'reset clipping control and internal plane disagree',{domValue:await page.locator('#clip-height').inputValue(),output:await page.locator('#clip-output').textContent()});
    const lost=await page.evaluate(()=>{const ext=window.engineeringViewer.renderer.getContext().getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;});
    await page.waitForTimeout(5500);await record(page,'context loss after toast expires',{extensionSupported:lost});await snap(page,'context-lost');
    await page.reload();await ready(page);await record(page,'context-loss reload recovery');
    await captureViewer(page);
    const disposal=await page.evaluate(()=>{const v=window.engineeringViewer,called=[];for(const pass of v.composer.passes){const orig=pass.dispose;pass.dispose=function(...args){called.push(this.constructor.name);return orig.apply(this,args);};}const before=v.composer.passes.map(p=>p.constructor.name);v.dispose();return {passes:before,called,canvasRemaining:document.querySelectorAll('#viewport canvas').length,dead:v.dead};});
    records.push({name:'viewer disposal pass instrumentation',...disposal});await save();
    await context.close();
    const failureContext=await browser.newContext({viewport:{width:1440,height:1000}});
    const missing=await failureContext.newPage();watch(missing,'deliberately aborted GLB');
    await missing.route('**/models/right-lower-leg.glb',route=>route.abort('failed'));
    await missing.goto(url);await missing.locator('#viewer-error:not([hidden])').waitFor();
    await record(missing,'GLB fetch failure');await snap(missing,'model-load-error');
    await missing.getByRole('button',{name:'Tibia',exact:true}).click();await record(missing,'catalogue usable after GLB failure');
    await missing.unroute('**/models/right-lower-leg.glb');await missing.reload();await ready(missing);await record(missing,'GLB reload recovery');
    await failureContext.close();
    const noGraphics=await browser.newContext({viewport:{width:1440,height:1000}});
    const noGL=await noGraphics.newPage();watch(noGL,'deliberately unavailable WebGL');
    await noGL.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl'||kind==='webgl2'||kind==='experimental-webgl'?null:original.call(this,kind,...args);};});
    await noGL.goto(url);await noGL.locator('#viewer-error:not([hidden])').waitFor();await record(noGL,'WebGL constructor failure');
    await noGL.getByRole('button',{name:'Tibia',exact:true}).click();await record(noGL,'catalogue usable with no WebGL');await snap(noGL,'webgl-unavailable');
    await noGraphics.close();
  } catch(error) {errors.push({kind:'audit failure',message:error.stack});throw error;}
  finally {await save();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
