// Batch 3 visual flow evidence. Baseline serves frozen committed main/CSS via Vite;
// final reads production markup. Neither mode edits application data or geometry.
const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const phase=process.argv.includes('--final')?'final':'baseline';
const out=path.join(__dirname,phase),root='C:/DEV/Leg';
const records=[],errors=[];
async function snapshot(page,name){
  const state=await page.evaluate(()=>{
    const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,display:c.display,outline:c.outline,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}};
    const e=document.activeElement,c=getComputedStyle(e),r=e.getBoundingClientRect();
    return {viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth},workspace:document.querySelector('.workspace').className,heading:document.querySelector('#detail h2')?.textContent,notesScroll:document.querySelector('#detail').scrollTop,active:{tag:e.tagName,id:e.id,text:e.textContent?.slice(0,120),action:e.getAttribute('data-action'),outline:c.outline,box:r.toJSON(),hitTag:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.tagName},left:rect('.left-panel'),right:rect('.right-panel'),search:rect('.search-box'),detail:rect('#detail'),canvas:rect('#viewport canvas'),viewportTop:rect('.viewport-top'),toolbar:rect('.viewport-toolbar'),hint:rect('.canvas-hint'),returnButton:rect('.return-to-notes'),returnHidden:document.querySelector('.return-to-notes')?.hidden,model:document.querySelector('#model-badge').textContent};
  });
  records.push({name,...state});
  await page.screenshot({path:path.join(out,name+'.png')});
  await fs.writeFile(path.join(out,name+'.yml'),await page.locator('body').ariaSnapshot());
  await fs.writeFile(path.join(out,'states.json'),JSON.stringify({phase,browser:page.context().browser().version(),records,errors},null,2));
  console.log(JSON.stringify({name,workspace:state.workspace,active:state.active.tag+'#'+state.active.id,heading:state.heading,horizontalOverflow:state.document.width>state.document.clientWidth+1}));
  if(phase==='final'&&state.document.width>state.document.clientWidth+1)throw new Error('Horizontal overflow '+name);
  if(phase==='final'&&state.workspace.includes('show-left')&&state.workspace.includes('show-right'))throw new Error('Both overlay drawers open '+name);
}
async function activate(page,locator,mode){if(mode==='pointer')await locator.click();else{await locator.focus();await page.keyboard.press('Enter');}}
(async()=>{
  await fs.mkdir(out,{recursive:true});
  const {createServer}=await import('../../../../../node_modules/vite/dist/node/index.js');
  const server=await createServer({root,cacheDir:root+'/output/pillars/visual/batch3-vite-cache',server:{host:'127.0.0.1',port:5174,strictPort:true},plugins:phase==='baseline'?[{name:'frozen-visual-baseline',enforce:'pre',async load(id){const file=id.replaceAll('\\','/').split('?')[0];if(file===root+'/src/main.ts'||file===root+'/src/style.css')return fs.readFile(root+'/output/pillars/visual/batch3-baseline/'+file.slice(root.length+1),'utf8');}}]:[]});
  await server.listen();let browser;
  try{
    browser=await chromium.launch({headless:false,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
    const context=await browser.newContext({deviceScaleFactor:1});const page=await context.newPage();
    page.on('pageerror',e=>errors.push({kind:'pageerror',message:String(e)}));
    page.on('console',m=>{if(m.type()==='error')errors.push({kind:'console',message:m.text()})});
    page.on('requestfailed',r=>errors.push({kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
    for(const [width,height] of [[320,740],[390,844],[768,1024],[1440,900]])for(const mode of ['pointer','keyboard']){
      console.log(`Starting ${width} ${mode}`);
      await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5174/',{waitUntil:'domcontentloaded',timeout:45000});
      await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
      const fontsReady=await page.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),15000))]));
      console.log(JSON.stringify({width,mode,fontsReady}));await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
      const prefix=`${width}-${mode}`;
      if(mode==='keyboard'){await page.keyboard.press('/');await snapshot(page,prefix+'-01-shortcut');}
      if(!(await page.locator('#search').isVisible()))await activate(page,page.locator('[data-action="left-panel"]'),mode);
      await page.getByRole('searchbox',{name:'Search structures'}).fill('abductor');
      await snapshot(page,prefix+'-02-search');
      await activate(page,page.locator('.part-select[data-id="abductor_hallucis"]'),mode);
      await snapshot(page,prefix+'-03-read');
      // Start the clinical leg from an unobstructed viewer in either baseline/final state.
      if(width<=1000){
        const cls=await page.locator('.workspace').getAttribute('class');
        if(cls.includes('show-left'))await activate(page,page.locator('[data-action="left-panel"]'),mode);
        if(cls.includes('show-right'))await activate(page,page.locator('[data-action="right-panel"]'),mode);
      }
      await activate(page,page.locator('#condition-chips [data-id="achilles_mid"]'),mode);
      await page.waitForTimeout(850);await snapshot(page,prefix+'-04-clinical');
      const priorHeading=await page.locator('#detail h2').textContent();
      const locate=page.getByRole('button',{name:'Locate on model',exact:false});await locate.scrollIntoViewIfNeeded();
      const priorNotes=await page.locator('#detail').textContent();const priorScroll=await page.locator('#detail').evaluate(e=>e.scrollTop);
      await activate(page,locate,mode);
      await page.waitForTimeout(850);await snapshot(page,prefix+'-05-locate');
      if(phase==='final'&&width<=1000){
        if((await page.locator('.workspace').getAttribute('class')).includes('show-right'))throw new Error('Locate kept right overlay');
        if(await page.evaluate(()=>document.activeElement.tagName)!=='CANVAS')throw new Error('Locate did not focus canvas');
        const back=page.locator('.return-to-notes');
        if(mode==='keyboard'){await back.focus();await snapshot(page,prefix+'-06-return-focus');}
        await activate(page,back,mode);await snapshot(page,prefix+'-07-return');
        if(await page.locator('#detail h2').textContent()!==priorHeading)throw new Error('Return changed active notes');
        if(await page.locator('#detail').textContent()!==priorNotes)throw new Error('Return changed note content');
        if(Math.abs(await page.locator('#detail').evaluate(e=>e.scrollTop)-priorScroll)>1)throw new Error('Return lost note scroll');
      }
    }
    const files=['src/main.ts','src/style.css','src/viewer.ts','src/catalogue.ts','src/tissue-palette.json','src/conditions.ts','src/landmarks.json','public/models/right-lower-leg.glb'];
    const fingerprints=await Promise.all(files.map(async file=>{const actual=phase==='baseline'&&['src/main.ts','src/style.css'].includes(file)?root+'/output/pillars/visual/batch3-baseline/'+file:root+'/'+file;return {file,sha256:crypto.createHash('sha256').update(await fs.readFile(actual)).digest('hex')};}));
    await fs.writeFile(path.join(out,'fingerprints.json'),JSON.stringify({phase,baselineCommit:phase==='baseline'?'313b366':null,fingerprints},null,2));
    await fs.writeFile(path.join(out,'errors.json'),JSON.stringify(errors,null,2));
  }finally{if(browser)await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
