const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'../../../../..');
const result={startedUtc:new Date().toISOString(),journeys:[],teaching:[],errors:[],failures:[]};
let current='setup';
const write=()=>fs.writeFile(path.join(__dirname,'results.json'),JSON.stringify(result,null,2)+'\n');
async function hashes(){const out={};for(const name of ['src/main.ts','src/style.css','src/catalogue.ts','src/conditions.ts','public/models/right-lower-leg.glb'])out[name]=createHash('sha256').update(await fs.readFile(path.join(root,name))).digest('hex');return out;}
async function snap(page,name,screenshot=false){await fs.writeFile(path.join(__dirname,`${name}.yml`),await page.locator('body').ariaSnapshot());if(screenshot)await page.screenshot({path:path.join(__dirname,`${name}.png`)});}
const settle=page=>page.waitForTimeout(250);
async function state(page){return page.evaluate(()=>{
 const d=document.querySelector('#detail'),a=document.activeElement,r=a.getBoundingClientRect(),hit=document.elementFromPoint(Math.max(0,Math.min(innerWidth-1,r.x+r.width/2)),Math.max(0,Math.min(innerHeight-1,r.y+r.height/2)));
 return {title:d.querySelector('h2')?.textContent,clinical:document.querySelector('#clinical-tab').getAttribute('aria-selected'),condition:document.querySelector('.condition-chip[aria-pressed="true"]')?.dataset.id??null,scroll:d.scrollTop,scrollMax:d.scrollHeight-d.clientHeight,query:document.querySelector('#search').value,workspace:document.querySelector('.workspace').className,detailInert:document.querySelector('#details-panel').inert,centerInert:document.querySelector('.center-panel').inert,anatomyInert:document.querySelector('#anatomy-panel').inert,focus:{tag:a.tagName,id:a.id,name:a.getAttribute('aria-label')??a.textContent?.trim().slice(0,65),inert:!!a.closest('[inert]'),visible:r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth,hit:!!hit&&(a===hit||a.contains(hit))},documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,detailWidth:d.clientWidth,detailScrollWidth:d.scrollWidth,viewerError:document.querySelector('#viewer-error').hidden?null:document.querySelector('#viewer-error').textContent};
 });}
function visibleFocus(s){assert.ok(s.focus.visible&&!s.focus.inert,'Focus is hidden or inert');}
function retained(s,route){assert.equal(s.condition,route.id);assert.equal(s.clinical,'true');assert.equal(s.title,route.title);}
async function keyboardTo(page,locator,backwards=false){
 const stops=[];
 for(let i=0;i<65;i++){
  if(await locator.evaluate(e=>e===document.activeElement))return stops;
  await page.keyboard.press(backwards?'Shift+Tab':'Tab');
  const s=await state(page);visibleFocus(s);stops.push(s.focus);
 }
 throw Error('Target not reached within 65 keyboard stops');
}
async function readAtPositiveScroll(page){
 const d=page.locator('#detail'),max=await d.evaluate(e=>e.scrollHeight-e.clientHeight);assert.ok(max>0,'Notes unexpectedly have no positive scroll position');
 const box=await d.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,Math.min(80,max));
 await page.waitForFunction(()=>document.querySelector('#detail').scrollTop>0);await settle(page);
 return state(page);
}
(async()=>{
 result.hashesBefore=await hashes();
 assert.equal(result.hashesBefore['src/catalogue.ts'],'60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557');
 assert.equal(result.hashesBefore['public/models/right-lower-leg.glb'],'a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda');
 const expected=JSON.parse(await fs.readFile(path.join(__dirname,'../batch2-content-ready.json'),'utf8')).entries;
 const {createServer}=await import('../../../../../node_modules/vite/dist/node/index.js');
 const temp=path.join(root,'output/pillars/education');await fs.mkdir(temp,{recursive:true});process.env.TEMP=temp;process.env.TMP=temp;
 const server=await createServer({root,configFile:false,cacheDir:path.join(temp,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});
 let browser;
 try{
  await server.listen();browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});result.browser=browser.version();
  for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]){
   const width=viewport.width,narrow=width<=1000;
   const context=await browser.newContext({viewport,deviceScaleFactor:1});const page=await context.newPage();page.setDefaultTimeout(12000);
   page.on('pageerror',e=>result.errors.push({at:current,kind:'pageerror',message:String(e)}));
   page.on('console',e=>{if(e.type()==='error')result.errors.push({at:current,kind:'console',message:e.text()});});
   page.on('requestfailed',r=>result.errors.push({at:current,kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
   try{
    current=`${width}-load`;await page.goto('http://127.0.0.1:5175/',{waitUntil:'domcontentloaded'});await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
    await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,7000))]));await page.locator('#toast').waitFor({state:'hidden',timeout:10000});await snap(page,`${width}-loaded`);
    for(const route of [{key:'foot',query:'plantar aponeurosis',part:'Plantar aponeurosis',id:'plantar_fasciopathy',label:'Plantar fasciitis',title:'Plantar fasciitis / fasciopathy',mode:'pointer'},{key:'calf',query:'soleus',part:'Soleus',id:'soleus_strain',label:'Soleus strain',title:'Soleus strain',mode:'keyboard'}]){
     current=`${width}-${route.key}`;const record={viewport,route:route.key,mode:route.mode};result.journeys.push(record);
     // A real shortcut opens Search; the calf selection/Locate/return use Tab and Enter.
     await page.keyboard.press('/');await settle(page);await snap(page,`${current}-search-open`);
     let s=await state(page);assert.equal(s.focus.id,'search');visibleFocus(s);record.searchOpening=s;
     await page.getByRole('searchbox',{name:'Search structures'}).fill(route.query);await snap(page,`${current}-results`,width===390&&route.key==='foot');
     const target=page.getByRole('button',{name:route.part,exact:true});
     if(route.mode==='keyboard'){record.selectionTabStops=await keyboardTo(page,target);await page.keyboard.press('Enter');}else await target.click();
     await settle(page);await snap(page,`${current}-structure`,true);s=await state(page);assert.equal(s.title,route.part);assert.equal(s.clinical,'false');assert.equal(s.detailInert,false);assert.ok(s.detailWidth===s.detailScrollWidth);assert.equal(s.documentWidth,width);
     if(narrow){assert.ok(s.workspace.includes('show-right'));assert.ok(!s.workspace.includes('show-left'));assert.equal(s.focus.id,'detail');visibleFocus(s);}
     record.structure=s;
     const related=page.locator('#detail').getByRole('button',{name:route.label,exact:true});
     if(route.mode==='keyboard'){record.relatedTabStops=await keyboardTo(page,related);await page.keyboard.press('Enter');}else await related.click();
     await settle(page);await snap(page,`${current}-notes`,true);s=await state(page);retained(s,route);assert.equal(s.scroll,0);if(narrow){assert.equal(s.focus.id,'detail');visibleFocus(s);}record.notesOpening=s;
     await readAtPositiveScroll(page);
     const locate=page.getByRole('button',{name:'Locate on model',exact:true});
     if(route.mode==='keyboard')record.locateTabStops=await keyboardTo(page,locate);else await locate.scrollIntoViewIfNeeded();
     const before=await state(page);assert.ok(before.scroll>0,'Locate prerequisite must retain a nonzero reading position');record.beforeLocate=before;
     if(route.mode==='keyboard')await page.keyboard.press('Enter');else await locate.click();
     await settle(page);await snap(page,`${current}-located`,true);s=await state(page);retained(s,route);record.located=s;
     if(narrow){assert.ok(!s.workspace.includes('show-right'));assert.equal(s.focus.tag,'CANVAS');visibleFocus(s);assert.equal(s.centerInert,false);assert.equal(s.detailInert,true);
      const back=page.locator('#viewport').getByRole('button',{name:'Back to clinical notes',exact:true});assert.ok(await back.isVisible());
      if(route.mode==='keyboard'){record.returnTabStops=await keyboardTo(page,back,true);await page.keyboard.press('Enter');}else await back.click();
      await settle(page);await snap(page,`${current}-returned`,true);s=await state(page);retained(s,route);assert.equal(s.focus.id,'detail');visibleFocus(s);assert.ok(s.scroll>0);assert.ok(Math.abs(s.scroll-before.scroll)<=1,`Scroll changed ${before.scroll} → ${s.scroll}`);record.returned=s;
      // Escape closes reading first; header return must retain the same case/scroll.
      await page.keyboard.press('Escape');await settle(page);await snap(page,`${current}-escape-reading`);s=await state(page);retained(s,route);visibleFocus(s);assert.ok(!s.workspace.includes('show-right'));record.escapeReading=s;
      await page.locator('header').getByRole('button',{name:'Back to clinical notes',exact:true}).click();await settle(page);s=await state(page);retained(s,route);assert.ok(Math.abs(s.scroll-before.scroll)<=1);record.headerReturn=s;
     }else{assert.equal(s.detailInert,false);assert.ok(Math.abs(s.scroll-before.scroll)<=1);record.desktopNotesRemainVisible=true;}
     // Escape while searching must not discard the existing clinical case.
     await page.keyboard.press('/');await settle(page);await page.getByRole('searchbox',{name:'Search structures'}).fill(route.query);await page.keyboard.press('Escape');await settle(page);await snap(page,`${current}-escape-search`);s=await state(page);retained(s,route);visibleFocus(s);if(width<=700)assert.equal(s.query,route.query);record.escapeSearch=s;
     if(narrow){await page.locator('header').getByRole('button',{name:'Back to clinical notes',exact:true}).click();await settle(page);s=await state(page);retained(s,route);assert.ok(Math.abs(s.scroll-before.scroll)<=1);}
     // Help closes before the clinical context; the opener receives focus.
     await page.getByRole('button',{name:'Help and model information'}).click();await snap(page,`${current}-help`);const help=await page.locator('#help-dialog').innerText();assert.ok(help.includes('Search structures')&&help.includes('Close open notes or anatomy list; otherwise clear selection and overlay.'));await page.keyboard.press('Escape');await settle(page);s=await state(page);retained(s,route);assert.equal(s.focus.name,'Help and model information');record.helpEscape=s;
     record.passed=true;await write();console.log(JSON.stringify({journey:current,passed:true,scroll:before.scroll,searchEscapeQuery:record.escapeSearch.query}));
    }
    // Existing content is sampled at every requested width without opening external sources again.
    for(const part of expected){
     current=`${width}-${part.id}`;await page.keyboard.press('/');await settle(page);await page.getByRole('searchbox',{name:'Search structures'}).fill(part.id==='foot_lumbricals'?'lumbrical':part.displayName);await snap(page,`${current}-search`);
     await page.getByRole('button',{name:part.displayName,exact:true}).click();await settle(page);await snap(page,`${current}-coverage`,true);
     assert.equal(await page.locator('#detail h2').innerText(),part.displayName);assert.equal(await page.locator('.detail-description').innerText(),part.description);assert.equal(await page.locator('.coverage-note p').innerText(),part.coverage);
     const text=await page.locator('#detail').innerText();for(const value of [part.attachments.origin,part.attachments.insertion,part.action])assert.ok(text.includes(value));
     assert.equal(await page.locator('.anatomy-references a').count(),part.teachingReferences.length);
     await page.locator('.anatomy-references').scrollIntoViewIfNeeded();await snap(page,`${current}-references`,part.id==='foot_lumbricals');const s=await state(page);assert.equal(s.documentWidth,width);assert.equal(s.detailWidth,s.detailScrollWidth);assert.equal(s.detailInert,false);
     result.teaching.push({viewport,id:part.id,exactTextAndCoverage:true,referenceCount:part.teachingReferences.length,state:s});await write();
    }
   }catch(e){result.failures.push({at:current,message:String(e),stack:e.stack});await snap(page,`${width}-failure`,true).catch(()=>{});await write();console.error(JSON.stringify(result.failures.at(-1)));}
   finally{await context.close();}
  }
 }finally{await browser?.close();await server.close();result.hashesAfter=await hashes();result.sourceStable=JSON.stringify(result.hashesBefore)===JSON.stringify(result.hashesAfter);result.finishedUtc=new Date().toISOString();await write();}
 assert.equal(result.failures.length,0);assert.ok(result.sourceStable);console.log(JSON.stringify({journeys:result.journeys.length,teaching:result.teaching.length,errors:result.errors,sourceStable:result.sourceStable}));
})().catch(async e=>{result.fatal=String(e);await write();console.error(e);process.exitCode=1;});
