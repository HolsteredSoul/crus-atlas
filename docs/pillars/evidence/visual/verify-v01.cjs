// Production V01 checks. No CSS injection; no baseline evidence is overwritten.
const {chromium}=require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const out=__dirname;
const errors=[],results=[];
(async()=>{
  const {createServer}=await import('../../../../node_modules/vite/dist/node/index.js');
  const server=await createServer({root:'C:/DEV/Leg',cacheDir:'C:/DEV/Leg/output/pillars/visual/.vite-cache',server:{host:'127.0.0.1',port:5174,strictPort:true}});
  await server.listen();
  const browser=await chromium.launch({headless:false,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
  try {
    const context=await browser.newContext({deviceScaleFactor:1});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
    for(const [width,height] of [[320,740],[375,667],[390,844],[700,900],[701,900],[1366,768],[1440,900]]) {
      await page.setViewportSize({width,height});
      await page.goto('http://127.0.0.1:5174/');
      await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
      await fs.writeFile(path.join(out,`v01-${width}x${height}.yml`),await page.locator('body').ariaSnapshot());
      const modes=[];
      for(const mode of ['compartment','hierarchical','inventory']) {
        await page.getByRole('combobox',{name:'Explode mode',exact:true}).selectOption(mode);
        const text=await page.locator('#explode-mode').evaluate(e=>{
          const style=getComputedStyle(e),c=document.createElement('canvas').getContext('2d');c.font=style.font;
          const text=e.selectedOptions[0].textContent;
          return {text,textWidth:c.measureText(text).width,available:e.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),font:style.font};
        });
        if(width<=700&&text.textWidth>text.available)throw new Error(`Clipped ${mode} at ${width}`);
        if(width===320||width===390)await page.locator('.explode-controls').screenshot({path:path.join(out,`v01-${width}-${mode}-toolbar.png`)});
        await page.getByRole('slider',{name:'Explode amount',exact:true}).focus();
        await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
        const stepped=await page.locator('#explode-value').textContent();
        await page.getByRole('button',{name:'Reassemble',exact:true}).click();
        await page.waitForTimeout(800);
        const reassembled=await page.locator('#explode-value').textContent();
        if(stepped!=='1%'||reassembled!=='0%')throw new Error(`Slider/reassembly failed ${width}/${mode}`);
        modes.push({mode,...text,stepped,reassembled});
      }
      await page.getByRole('combobox',{name:'Explode mode',exact:true}).selectOption('compartment');
      const slider=await page.getByRole('slider',{name:'Explode amount',exact:true}).boundingBox();
      await page.mouse.click(slider.x+slider.width*.55,slider.y+slider.height/2);
      const pointerAmount=Number(await page.locator('#explode').inputValue());
      if(!(pointerAmount>0&&pointerAmount<1))throw new Error('Pointer slider input failed');
      await page.waitForTimeout(500);
      if(width===320||width===390)await page.screenshot({path:path.join(out,`v01-${width}x${height}-pointer-exploded.png`)});
      await page.getByRole('button',{name:'Reassemble',exact:true}).click();
      await page.waitForTimeout(900);
      const dimensions=await page.evaluate(()=>{
        const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,client:e.clientWidth,scroll:e.scrollWidth,display:getComputedStyle(e).display}};
        return {document:{clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},dock:rect('.bottom-dock'),explode:rect('.explode-controls'),canvas:rect('#viewport'),children:[...document.querySelector('.explode-controls').children].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,x:r.x,right:r.right,width:r.width}})};
      });
      if(dimensions.document.scrollWidth>dimensions.document.clientWidth+1)throw new Error(`Document overflow ${width}`);
      if(width<=700&&(dimensions.explode.height>80||dimensions.children.some(c=>c.x<dimensions.dock.x||c.right>dimensions.dock.right+1)))throw new Error(`Narrow toolbar bounds ${width}`);
      await page.screenshot({path:path.join(out,`v01-${width}x${height}-implemented.png`)});
      results.push({width,height,modes,pointerAmount,...dimensions});
      console.log(JSON.stringify({width,height,document:dimensions.document,canvasHeight:dimensions.canvas.height,dockHeight:dimensions.dock.height,explodeHeight:dimensions.explode.height,display:dimensions.explode.display,pointerAmount}));
      await fs.writeFile(path.join(out,'v01-verification.json'),JSON.stringify({browser:browser.version(),results,errors},null,2));
    }
    if(errors.length)throw new Error('Browser errors recorded');
  } finally {await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
