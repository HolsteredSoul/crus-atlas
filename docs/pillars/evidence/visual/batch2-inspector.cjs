// Inspector presentation check using real current app content. No DOM/text injection.
// Draft captures may show the expected pre-export metadata mismatch; final requires ready model.
const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const phase=process.argv.includes('--final')?'final':process.argv.includes('--styled')?'draft-styled':'draft-unstyled';
const out=path.join(__dirname,'batch2-'+phase);
const records=[],errors=[];
(async()=>{
  await fs.mkdir(out,{recursive:true});
  const {createServer}=await import('../../../../node_modules/vite/dist/node/index.js');
  const server=await createServer({root:'C:/DEV/Leg',cacheDir:'C:/DEV/Leg/output/pillars/visual/batch2-vite-cache',server:{host:'127.0.0.1',port:5174,strictPort:true}});
  await server.listen();
  let browser;
  try {
    browser=await chromium.launch({headless:false,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
    const context=await browser.newContext({deviceScaleFactor:1});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push({kind:'pageerror',message:String(e)}));
    page.on('console',m=>{if(m.type()==='error')errors.push({kind:'console',message:m.text()})});
    page.on('requestfailed',r=>errors.push({kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
    for(const [width,height] of [[1440,900],[1366,768],[390,844],[320,740]]) {
      await page.setViewportSize({width,height});
      await page.goto('http://127.0.0.1:5174/');
      await page.waitForFunction(()=>!document.querySelector('#model-badge').textContent.includes('Loading'),{},{timeout:45000});
      await page.evaluate(()=>document.fonts.ready);
      const modelStatus=await page.locator('#model-badge').textContent();
      if(phase==='final'&&!modelStatus.includes('CC BY-SA'))throw new Error('Final check requires synchronized model: '+modelStatus);
      await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
      await fs.writeFile(path.join(out,`${width}-initial.yml`),await page.locator('body').ariaSnapshot());
      for(const id of ['abductor_hallucis','extensor_digitorum_brevis','foot_lumbricals']) {
        if(width<=1000)await page.getByRole('button',{name:'Toggle anatomy panel',exact:true}).click();
        await page.getByRole('searchbox',{name:'Search structures'}).fill(id);
        await page.locator(`.part-select[data-id="${id}"]`).click();
        if(width<=1000)await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
        await fs.writeFile(path.join(out,`${width}-${id}.yml`),await page.locator('#detail').ariaSnapshot());
        await page.locator('#detail').evaluate(e=>e.scrollTop=0);
        if(phase==='final')await page.screenshot({path:path.join(out,`${width}-${id}-overview.png`)});
        if(await page.locator('.coverage-note').count()!==1)throw new Error(`No actual coverage markup for ${id}`);
        await page.locator('.coverage-note').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(out,`${width}-${id}-coverage.png`)});
        const coverage=await page.locator('.coverage-note').evaluate(e=>({text:e.textContent,box:e.getBoundingClientRect().toJSON(),style:{display:getComputedStyle(e).display,fontSize:getComputedStyle(e).fontSize,color:getComputedStyle(e).color,background:getComputedStyle(e).backgroundColor},html:e.outerHTML}));
        const refs=page.locator('.anatomy-references a');
        const count=await refs.count();
        let references=[],focus=null;
        if(count){
          await page.locator('#detail [data-action="isolate"]').focus();
          await page.keyboard.press('Tab');
          focus=await page.evaluate(()=>{const e=document.activeElement,c=getComputedStyle(e);return {text:e.textContent,tag:e.tagName,inAnatomyReferences:!!e.closest('.anatomy-references'),outline:c.outline,offset:c.outlineOffset,box:e.getBoundingClientRect().toJSON()}});
          await page.screenshot({path:path.join(out,`${width}-${id}-references-focus.png`)});
          references=await refs.evaluateAll(links=>links.map(e=>({text:e.textContent,href:e.getAttribute('href'),box:e.getBoundingClientRect().toJSON(),fontSize:getComputedStyle(e).fontSize,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth})));
          if(focus.tag!=='A'||!focus.inAnatomyReferences||focus.outline.includes('none'))throw new Error(`Reference keyboard focus not apparent ${width}/${id}`);
        }
        const bounds=await page.evaluate(()=>{const e=document.querySelector('#detail'),r=e.getBoundingClientRect();return {documentWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,detailWidth:e.clientWidth,detailScrollWidth:e.scrollWidth,detailHeight:e.clientHeight,detailScrollHeight:e.scrollHeight,detailBox:r.toJSON(),explodeDisplay:getComputedStyle(document.querySelector('.explode-controls')).display,explodeHeight:document.querySelector('.explode-controls').getBoundingClientRect().height}});
        if(bounds.documentWidth>bounds.clientWidth+1||bounds.detailScrollWidth>bounds.detailWidth+1)throw new Error(`Inspector overflow ${width}/${id}`);
        records.push({width,height,id,modelStatus,coverage,references,focus,bounds});
        await fs.writeFile(path.join(out,'measurements.json'),JSON.stringify({phase,browser:browser.version(),records,errors},null,2));
        console.log(JSON.stringify({phase,width,id,modelStatus,referenceCount:count,documentWidth:bounds.documentWidth,clientWidth:bounds.clientWidth,detailWidth:bounds.detailWidth,detailScrollWidth:bounds.detailScrollWidth}));
      }
    }
    await fs.writeFile(path.join(out,'errors.json'),JSON.stringify(errors,null,2));
  } finally {if(browser)await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
