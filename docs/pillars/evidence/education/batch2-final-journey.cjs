const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const out=__dirname,root=path.resolve(out,'../../../..');
const results={checkedAtUtc:new Date().toISOString(),records:[],citations:[],appErrors:[]};
async function save(){await fs.writeFile(path.join(out,'batch2-final-results.json'),JSON.stringify(results,null,2)+'\n');}
async function snapshot(page,name,screenshot=true){
 const ax=await page.locator('body').ariaSnapshot();
 await fs.writeFile(path.join(out,`batch2-final-${name}.yml`),ax);
 if(screenshot)await page.screenshot({path:path.join(out,`batch2-final-${name}.png`)});
 return ax;
}
async function unchangedState(page,name){
 const state=await page.evaluate(()=>({title:document.querySelector('#detail h2')?.textContent,structureTab:document.querySelector('#structure-tab')?.getAttribute('aria-selected'),clearOverlayHidden:document.querySelector('#clear-condition')?.hidden,clinicalDot:document.querySelector('#clinical-dot')?.classList.contains('on'),errorHidden:document.querySelector('#viewer-error')?.hidden}));
 assert.equal(state.title,name);assert.equal(state.structureTab,'true');assert.equal(state.clearOverlayHidden,true);assert.equal(state.clinicalDot,false);assert.equal(state.errorHidden,true);
 return state;
}
function citationMarker(url){
 if(url.includes('uams.edu'))return 'Muscles of the Lower Limb';
 if(url.includes('luc.edu'))return 'ABDUCTOR HALLUCIS';
 if(url.includes('ttuhscep.edu'))return 'Anatomy Tables';
 if(url.includes('jstage.jst.go.jp'))return 'Insertions of the Lumbrical and Interosseous Muscles';
 if(url.includes('PMC10231165'))return 'A Rare Variation of Plantar Interossei';
 return 'Foot Muscles';
}
(async()=>{
 const expected=JSON.parse(await fs.readFile(path.join(out,'batch2-content-ready.json'),'utf8'));
 results.catalogueSha256=createHash('sha256').update(await fs.readFile(path.join(root,'src/catalogue.ts'))).digest('hex');
 assert.equal(results.catalogueSha256,expected.catalogueSha256,'Frozen catalogue changed');
 const binary=await fs.readFile(path.join(root,'public/models/right-lower-leg.glb'));
 results.glbSha256=createHash('sha256').update(binary).digest('hex');
 const gltf=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)).toString('utf8'));
 const nodes=gltf.nodes.filter(n=>n.mesh!==undefined);assert.equal(nodes.length,94);results.glbEntryCount=nodes.length;
 for(const part of expected.entries){
  const node=nodes.find(n=>n.extras.id===part.id);assert.ok(node);
  for(const key of ['displayName','attachments','action','description','coverage','teachingReferences','provenance'])assert.deepEqual(node.extras[key],part[key],`${part.id}.${key}`);
 }
 results.frozenTeachingMetadataMatchesExport=true;
 const {createServer}=await import('../../../../node_modules/vite/dist/node/index.js');
 const temp=path.join(root,'output/pillars/education');await fs.mkdir(temp,{recursive:true});process.env.TEMP=temp;process.env.TMP=temp;
 const server=await createServer({root,configFile:false,cacheDir:path.join(temp,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});
 let browser;
 try{
  await server.listen();
  browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
  results.browser=browser.version();
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('pageerror',e=>results.appErrors.push({kind:'pageerror',message:String(e)}));
  page.on('console',m=>{if(m.type()==='error')results.appErrors.push({kind:'console',message:m.text()})});
  page.on('requestfailed',r=>results.appErrors.push({kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
  await page.goto('http://127.0.0.1:5175/');
  await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
  await page.evaluate(()=>document.fonts.ready);await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
  await snapshot(page,'loaded',false);
  results.loadedBadge=await page.locator('#model-badge').innerText();
  for(const part of expected.entries){
   await page.getByRole('searchbox',{name:'Search structures'}).fill(part.id==='foot_lumbricals'?'lumbrical':part.displayName);
   let ax=await snapshot(page,`${part.id}-search`,false);
   assert.ok(ax.includes(part.displayName),'Search did not expose expected target');
   await page.getByRole('button',{name:part.displayName,exact:true}).click();
   ax=await snapshot(page,`${part.id}-selected`,false);
   assert.ok(ax.includes('Model coverage')&&ax.includes('Anatomy references'));
   assert.equal(await page.locator('.detail-description').innerText(),part.description);
   assert.equal(await page.locator('.coverage-note p').innerText(),part.coverage);
   assert.equal(await page.locator('.anatomy-references a').count(),part.teachingReferences.length);
   const detail=await page.locator('#detail').innerText();
   for(const value of [part.attachments.origin,part.attachments.insertion,part.action])assert.ok(detail.includes(value));
   await page.locator('.view-presets').getByRole('button',{name:part.id==='extensor_digitorum_brevis'?'Foot':'Sole',exact:true}).click();
   await page.waitForTimeout(850);await page.getByRole('button',{name:'Focus F',exact:true}).click();await page.waitForTimeout(850);
   await page.locator('#detail h2').scrollIntoViewIfNeeded();await snapshot(page,`${part.id}-overview`);
   const state=await unchangedState(page,part.displayName);
   results.records.push({id:part.id,viewport:{width:1440,height:900},teachingTextMatches:true,coverageMatches:true,referenceCount:part.teachingReferences.length,state});await save();
   await page.locator('.anatomy-references').scrollIntoViewIfNeeded();await snapshot(page,`${part.id}-references`);
   for(let i=0;i<part.teachingReferences.length;i++){
    const link=page.locator('.anatomy-references a').nth(i),ref=part.teachingReferences[i];
    assert.equal(await link.getAttribute('href'),ref.url);assert.equal(await link.getAttribute('target'),'_blank');
    const rel=await link.getAttribute('rel');assert.ok(rel.includes('noopener')&&rel.includes('noreferrer'));
    const popupPromise=page.waitForEvent('popup');await link.click();const popup=await popupPromise;
    const citation={part:part.id,label:ref.title,requestedUrl:ref.url};
    try{
     await popup.waitForLoadState('domcontentloaded',{timeout:20000});
     const body=await popup.locator('body').innerText({timeout:10000});citation.finalUrl=popup.url();citation.title=await popup.title();
     citation.challenge=/checking your browser|verify you are human|captcha|access denied|just a moment|unusual traffic/i.test(body.slice(0,7000));
     citation.expectedArticleMarker=citationMarker(ref.url);citation.articleTextPresent=body.toLowerCase().includes(citation.expectedArticleMarker.toLowerCase());
     citation.status=citation.challenge?'access_challenge':citation.articleTextPresent?'article_text_present':'article_not_confirmed';
    }catch(error){citation.finalUrl=popup.url();citation.status='navigation_error';citation.error=String(error);}
    finally{await popup.close();}
    citation.atlasStatePreserved=await unchangedState(page,part.displayName);results.citations.push(citation);console.log(JSON.stringify(citation));await save();
   }
  }
  await page.setViewportSize({width:390,height:844});
  await snapshot(page,'narrow-start',false);
  await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
  await page.locator('#detail h2').scrollIntoViewIfNeeded();await snapshot(page,'lumbricals-narrow-coverage');
  await page.locator('.anatomy-references').scrollIntoViewIfNeeded();await snapshot(page,'lumbricals-narrow-references');
  const narrow=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,detailWidth:document.querySelector('#detail').clientWidth,detailScrollWidth:document.querySelector('#detail').scrollWidth,heading:document.querySelector('#detail h2').textContent,coverage:document.querySelector('.coverage-note p').textContent}));
  assert.ok(narrow.documentWidth<=390);assert.ok(narrow.detailScrollWidth<=narrow.detailWidth);results.narrow=narrow;
  await unchangedState(page,'Lumbricals of foot · partial source');
  results.status='app journey complete; inspect citation statuses for external access limits';await save();
 }finally{if(browser)await browser.close();await server.close();}
})().catch(async error=>{results.failure=String(error);await save();console.error(error);process.exitCode=1;});
