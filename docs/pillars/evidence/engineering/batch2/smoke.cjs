const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../../..');
const output=__dirname;
const results=[],errors=[];
let browser,server,page;
function nodeIds(binary){const gltf=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));return gltf.nodes.filter(n=>n.mesh!==undefined).map(n=>n.extras.id);}
async function save(){const fingerprints={};for(const file of ['src/main.ts','src/catalogue.ts','src/viewer.ts','src/style.css','tests/atlas.test.ts','assets/supplements.json','public/models/right-lower-leg.glb','public/models/manifest.json','assets/review/foot-clinical-registration.json'])fingerprints[file]=crypto.createHash('sha256').update(await fs.readFile(path.join(root,file))).digest('hex');await fs.writeFile(path.join(output,'smoke-results.json'),JSON.stringify({timestamp:new Date().toISOString(),browser:browser?.version(),viewport:page?.viewportSize(),server:'http://127.0.0.1:5177/',fingerprints,results,errors},null,2));}
async function snapshot(name){await fs.writeFile(path.join(output,name+'.yml'),await page.locator('body').ariaSnapshot());await page.screenshot({path:path.join(output,name+'.png')});}
async function check(name,run){try{const observation=await run();results.push({name,pass:true,observation});console.log('PASS',name);}catch(error){results.push({name,pass:false,error:error.stack});console.log('FAIL',name,String(error));}await save();}
async function select(id){const search=page.getByRole('searchbox',{name:'Search structures'});await search.fill(id);const row=page.locator(`#tree .part-select[data-id="${id}"]`);await row.focus();await page.keyboard.press('Enter');assert.equal(await row.evaluate(e=>document.activeElement===e),true,'Selection must keep tree focus');return row;}
async function consistent(){const state=await page.evaluate(()=>({text:document.querySelector('#part-count').textContent,visible:window.engViewer.stats.visible,total:window.engCatalogue.catalogue.length}));assert.equal(state.text,`${state.visible} / ${state.total} visible`);return state;}
async function inspectTeaching(part){
 const expectedRefs=part.teachingReferences??[];
 const coverage=page.locator('.coverage-note');const referenceSection=page.locator('.anatomy-references');
 assert.equal(await coverage.count(),part.coverage?1:0);assert.equal(await referenceSection.count(),expectedRefs.length?1:0);
 if(part.coverage){assert.equal(await coverage.locator('p').textContent(),part.coverage.trim());assert.equal(await page.getByRole('heading',{name:'Model coverage',exact:true}).count(),1);}
 assert.equal(await page.locator('#detail .detail-description').textContent(),part.description);
 const links=await referenceSection.locator('a').evaluateAll(els=>els.map(e=>({title:e.textContent.trim(),url:e.getAttribute('href'),target:e.target,rel:e.rel})));
 assert.deepEqual(links,expectedRefs.map(r=>({title:r.title,url:r.url,target:'_blank',rel:'noopener noreferrer'})));
 assert.equal(await page.getByRole('tab',{name:'Structure',exact:true}).getAttribute('aria-selected'),'true');
 assert.equal(await page.evaluate(()=>window.engViewer.condition),null,'Teaching selection must not activate a clinical overlay');
 return {id:part.id,coverage:part.coverage,references:links};
}
(async()=>{
 const {createServer}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href);
 server=await createServer({root,cacheDir:path.join(root,'output/pillars/engineering/batch2-vite-cache'),server:{host:'127.0.0.1',port:5177,strictPort:true}});
 try {
  await server.listen();
  browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
  page=await context.newPage();page.on('pageerror',e=>errors.push({kind:'pageerror',message:String(e)}));page.on('requestfailed',r=>errors.push({kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
  await page.goto('http://127.0.0.1:5177/',{waitUntil:'domcontentloaded',timeout:60000});await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
  const fonts=await page.evaluate(async()=>({ready:await Promise.race([document.fonts.ready.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),10000))]),faces:[...document.fonts].map(f=>({family:f.family,status:f.status}))}));
  results.push({name:'font readiness observation',pass:true,observation:fonts});
  await fs.writeFile(path.join(output,'initial.yml'),await page.locator('body').ariaSnapshot());
  await page.evaluate(async()=>{
   const loaded=pathname=>{const entry=performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname===pathname).at(-1);if(!entry)throw new Error('Missing loaded module '+pathname);return entry.name;};
   window.engCatalogue=await import(loaded('/src/catalogue.ts'));
   const {AtlasViewer}=await import(loaded('/src/viewer.ts'));const original=AtlasViewer.prototype.select;
   AtlasViewer.prototype.select=function(...args){window.engViewer=this;AtlasViewer.prototype.select=original;return original.apply(this,args);};
  });
  await select('tibia');assert.equal(await page.evaluate(()=>!!window.engViewer),true,'Capture actual loaded viewer');
  const catalogue=await page.evaluate(()=>window.engCatalogue.catalogue);
  const baselineIds=nodeIds(await fs.readFile(path.join(root,'output/pillars/batch2-baseline-20261105/public/models/right-lower-leg.glb')));
  const additions=catalogue.filter(p=>!baselineIds.includes(p.id));
  await check('ready model matches registry membership',async()=>{const state=await page.evaluate(()=>({ids:[...window.engViewer.pieces.keys()].sort(),catalogue:window.engCatalogue.catalogue.map(p=>p.id).sort()}));assert.deepEqual(state.ids,state.catalogue);return {count:state.ids.length,added:additions.map(p=>p.id),...await consistent()};});
  for(const part of catalogue.filter(p=>p.teachingReferences||p.coverage))await check('teaching and coverage: '+part.id,async()=>{await select(part.id);return await inspectTeaching(part);});
  await check('missing optional teaching fields create no empty headings or wiki citation',async()=>{const part=catalogue.find(p=>!p.coverage&&!p.teachingReferences&&p.wikiUrl);assert.ok(part);await select(part.id);const result=await inspectTeaching(part);assert.equal(await page.locator('.anatomy-references a').count(),0);return result;});
  await check('new text and URL attributes are escaped; unsupported protocols are omitted',async()=>{
   const fixture=await page.evaluate(()=>{const part=window.engCatalogue.byId.get('tibia');window.engOriginalTeaching={coverage:part.coverage,teachingReferences:part.teachingReferences};const text='<strong data-engineering-injection="yes">Literal & "quoted" text</strong>';const url='https://example.invalid/reference?q="quoted"&x=<tag>';part.coverage=text;part.teachingReferences=[{title:text,url},{title:'Unsafe',url:'javascript:alert(1)'},{title:'Relative',url:'//example.invalid'},{title:'Malformed',url:'https://'}];return {text,url};});
   try{await select('tibia');assert.equal(await page.locator('.coverage-note p').textContent(),fixture.text);assert.equal(await page.locator('[data-engineering-injection]').count(),0);assert.equal(await page.locator('.anatomy-references a').count(),1);assert.equal(await page.locator('.anatomy-references a').getAttribute('href'),fixture.url);assert.equal(await page.locator('.anatomy-references a').textContent(),fixture.text+' ');return {literalText:true,validHttpsOnly:true};}
   finally{await page.evaluate(()=>{const part=window.engCatalogue.byId.get('tibia');Object.assign(part,window.engOriginalTeaching);});await select('tibia');}
  });
  await check('existing interpreted and disputed source notices retained',async()=>{const out=[];for(const [id,pattern] of [['deep_anterior_tibiotalar',/interpret|possible/i],['superior_fibular_retinaculum',/disputed|unresolved/i]]){await select(id);const text=await page.locator('#detail').textContent();assert.match(text,pattern);out.push({id,title:await page.locator('#detail h2').textContent(),hidden:await page.evaluate(id=>window.engViewer.hidden.has(id),id)});}assert.equal(out[1].hidden,true);return out;});
  await check('repeat keyboard selection, eye toggle and disclosure preserves focus',async()=>{await select('tibia');const eye=page.locator('#tree [data-action="visibility"][data-id="tibia"]');await page.keyboard.press('Tab');assert.equal(await eye.evaluate(e=>document.activeElement===e),true);for(const key of ['Enter','Space']){await page.keyboard.press(key);assert.equal(await eye.evaluate(e=>document.activeElement===e),true);await consistent();}await page.getByRole('searchbox',{name:'Search structures'}).fill('');const bones=page.locator('#tree [data-action="system"][data-id="bone"]');await bones.focus();for(let n=0;n<2;n++){await page.keyboard.press('Enter');assert.equal(await bones.evaluate(e=>document.activeElement===e),true);}});
  await check('hidden selected focus and cross-selection isolation remain repaired',async()=>{await select('tibia');await page.keyboard.press('i');assert.equal((await consistent()).visible,1);await page.keyboard.press('h');assert.equal((await consistent()).visible,0);await page.keyboard.press('f');assert.equal((await consistent()).visible,1);assert.equal(await page.locator('#tree [data-action="visibility"][data-id="tibia"]').getAttribute('aria-label'),'Hide Tibia');await page.getByRole('button',{name:'Reset atlas',exact:true}).click();await select('cuboid');await page.keyboard.press('i');await select('abductor_hallucis');await page.keyboard.press('f');const ids=await page.evaluate(()=>[...window.engViewer.isolated].sort());assert.deepEqual(ids,['abductor_hallucis','cuboid']);assert.equal((await consistent()).visible,2);return {isolated:ids};});
  await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
  await check('Sole and all explode modes remain usable',async()=>{await page.getByRole('button',{name:'Sole',exact:true}).click();await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>window.engViewer.camera.position.y<0));for(const mode of ['compartment','hierarchical','inventory']){await page.getByRole('combobox',{name:'Explode mode'}).selectOption(mode);await page.getByRole('slider',{name:'Explode amount',exact:true}).focus();await page.keyboard.press('End');await page.waitForTimeout(600);assert.ok(await page.evaluate(()=>[...window.engViewer.pieces.values()].every(p=>p.mesh.position.toArray().every(Number.isFinite))));}await page.getByRole('button',{name:'Reassemble',exact:true}).click();await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>Math.max(...[...window.engViewer.pieces.values()].map(p=>p.mesh.position.distanceTo(p.base)))<.001));});
  for(const part of additions)await check('accepted new part pointer picking from Sole: '+part.id,async()=>{
   await page.getByRole('button',{name:'Reset atlas',exact:true}).click();await select(part.id);await page.keyboard.press('i');await page.getByRole('button',{name:'Sole',exact:true}).click();await page.getByRole('button',{name:'Focus selection',exact:true}).click();await page.waitForTimeout(150);
   const point=await page.evaluate(id=>{const v=window.engViewer,p=v.pieces.get(id),mesh=p.mesh,attribute=mesh.geometry.attributes.position,index=mesh.geometry.index;mesh.updateMatrixWorld(true);v.camera.updateMatrixWorld(true);const r=v.renderer.domElement.getBoundingClientRect();const count=index?index.count:attribute.count;for(let i=0;i<count;i+=Math.max(3,Math.floor(count/600/3)*3)){const point=mesh.position.clone().set(0,0,0);for(let j=0;j<3&&i+j<count;j++)point.add(mesh.position.clone().fromBufferAttribute(attribute,index?index.getX(i+j):i+j));point.divideScalar(3).applyMatrix4(mesh.matrixWorld).project(v.camera);if(Math.abs(point.x)>.9||Math.abs(point.y)>.9||Math.abs(point.z)>1)continue;const x=(point.x*.5+.5)*r.width,y=(-point.y*.5+.5)*r.height;if(document.elementFromPoint(r.x+x,r.y+y)!==v.renderer.domElement)continue;if(v.hit({clientX:r.x+x,clientY:r.y+y})===id)return {x,y};}throw new Error('No visible selectable triangle found');},part.id);
   await page.getByRole('button',{name:'Clear selection',exact:true}).click();assert.equal(await page.evaluate(()=>window.engViewer.selected),null);await page.locator('#viewport canvas').click({position:point});assert.equal(await page.evaluate(()=>window.engViewer.selected),part.id);await inspectTeaching(part);await snapshot('new-part-sole');return {id:part.id,pointer:point,...await consistent()};
  });
  await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
  await select('abductor_hallucis');await page.locator('.coverage-note').scrollIntoViewIfNeeded();await snapshot('desktop-coverage');await page.locator('.anatomy-references').scrollIntoViewIfNeeded();await snapshot('desktop-references');
  await check('390px teaching panel and source links remain reachable',async()=>{await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();await page.locator('.coverage-note').scrollIntoViewIfNeeded();await snapshot('narrow-coverage');await page.locator('.anatomy-references').scrollIntoViewIfNeeded();const links=page.locator('.anatomy-references a');await links.first().focus();assert.equal(await links.first().evaluate(e=>document.activeElement===e),true);await page.keyboard.press('Tab');assert.equal(await links.nth(1).evaluate(e=>document.activeElement===e),true);await snapshot('narrow-references');const dimensions=await page.locator('#detail').evaluate(e=>({scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth}));assert.ok(dimensions.scrollWidth<=dimensions.clientWidth+1);assert.ok(dimensions.documentWidth<=dimensions.viewport+1);return dimensions;});
  await page.setViewportSize({width:1440,height:1000});
  await select('foot_lumbricals');await page.locator('.coverage-note').scrollIntoViewIfNeeded();await snapshot('lumbrical-coverage');
  await check('source link opens separately without activating clinical mode',async()=>{await select('abductor_hallucis');const link=page.locator('.anatomy-references a').first();const href=await link.getAttribute('href');const popupPromise=page.waitForEvent('popup');await link.click();const popup=await popupPromise;let navigation;try{await popup.waitForLoadState('domcontentloaded',{timeout:15000});navigation={url:popup.url(),title:await popup.title()};}catch(error){navigation={url:popup.url(),limitation:String(error)};}await popup.close();assert.equal(await page.getByRole('tab',{name:'Structure',exact:true}).getAttribute('aria-selected'),'true');assert.equal(await page.evaluate(()=>window.engViewer.condition),null);return {requested:href,navigation};});
  await check('no unexpected application exceptions',async()=>{assert.equal(errors.filter(e=>e.kind==='pageerror').length,0);return {requestFailures:errors.filter(e=>e.kind==='requestfailed')};});
  await context.close();
 }catch(error){errors.push({kind:'runner',message:error.stack});throw error;}
 finally{await save();await browser?.close();await server?.close();}
 if(results.some(r=>!r.pass))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
