const {chromium} = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const out=__dirname, records=[], errors=[];
async function snapshot(page,name,screenshot=true){
  const ax=await page.locator('body').ariaSnapshot();
  await fs.writeFile(path.join(out,name+'.yml'),ax);
  if(screenshot) await page.screenshot({path:path.join(out,name+'.png')});
  const record=await page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},title:document.querySelector('#detail h2')?.textContent,detail:document.querySelector('#detail')?.textContent,links:[...document.querySelectorAll('#detail a')].map(a=>({text:a.textContent,href:a.href})),results:[...document.querySelectorAll('#tree .part-select')].map(b=>({id:b.dataset.id,name:b.textContent,selected:b.getAttribute('aria-pressed')})),visibleCount:document.querySelector('#part-count')?.textContent,overlayClearVisible:!document.querySelector('#clear-condition')?.hidden,workspaceClass:document.querySelector('.workspace')?.className}));
  records.push({name,...record});
  await fs.writeFile(path.join(out,'browser-results.json'),JSON.stringify({browser:page.context().browser().version(),records,errors},null,2));
  console.log(JSON.stringify({name,title:record.title,links:record.links,results:record.results,visibleCount:record.visibleCount,overlay:record.overlayClearVisible}));
  return ax;
}
(async()=>{
  const {createServer}=await import('../../../../node_modules/vite/dist/node/index.js');
  const root=path.resolve(out,'../../../..'),temp=path.join(root,'output/pillars/education');
  await fs.mkdir(temp,{recursive:true});process.env.TEMP=temp;process.env.TMP=temp;
  const server=await createServer({root,configFile:false,cacheDir:path.join(temp,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});
  let browser;
  try{
    await server.listen();
    browser=await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
    const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push({kind:'pageerror',message:String(e)}));
    page.on('console',m=>{if(m.type()==='error')errors.push({kind:'console',message:m.text()})});
    page.on('requestfailed',r=>errors.push({kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
    await page.goto('http://127.0.0.1:5175/');
    await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('#toast').waitFor({state:'hidden',timeout:10000});
    await snapshot(page,'02-start');
    for(const term of ['big toe','peroneal','plantar fascia','EDB','FDB','hallux','abductor']){
      await page.getByRole('searchbox',{name:'Search structures'}).fill(term);
      await snapshot(page,'search-'+term.replaceAll(' ','-'),false);
    }
    await page.getByRole('button',{name:'Abductor hallucis',exact:true}).click();
    let ax=await snapshot(page,'03-abductor-selected');
    if(!ax.includes('button "Focus F"'))throw new Error('Expected Focus control missing from fresh snapshot');
    await page.getByRole('button',{name:'Sole',exact:true}).click();
    await page.waitForTimeout(800);
    await page.getByRole('button',{name:'Focus F',exact:true}).click();
    await page.waitForTimeout(800);
    await snapshot(page,'04-abductor-sole-focused');
    await page.getByRole('searchbox',{name:'Search structures'}).fill('cuboid');
    ax=await snapshot(page,'cuboid-search',false);
    if(!ax.includes('button "Cuboid"'))throw new Error('Cuboid search failed');
    await page.getByRole('button',{name:'Cuboid',exact:true}).click();
    await snapshot(page,'05-cuboid');
    await page.getByRole('searchbox',{name:'Search structures'}).fill('extensor digitorum brevis');
    ax=await snapshot(page,'edb-search',false);
    if(!ax.includes('button "Extensor digitorum brevis"'))throw new Error('EDB search failed');
    await page.getByRole('button',{name:'Extensor digitorum brevis',exact:true}).click();
    await snapshot(page,'06-edb');
    await page.getByRole('searchbox',{name:'Search structures'}).fill('plantar aponeurosis');
    ax=await snapshot(page,'fascia-search',false);
    if(!ax.includes('button "Plantar aponeurosis"'))throw new Error('Fascia search failed');
    await page.getByRole('button',{name:'Plantar aponeurosis',exact:true}).click();
    await page.getByRole('button',{name:'Focus F',exact:true}).click();
    await page.waitForTimeout(800);
    await snapshot(page,'07-fascia');
    await page.getByRole('button',{name:'Plantar fasciitis',exact:true}).first().click();
    await page.waitForTimeout(800);
    ax=await snapshot(page,'08-clinical');
    if(!ax.includes('link "AAOS'))throw new Error('Clinical reference absent');
    const aaos=page.locator('#detail').getByRole('link',{name:/AAOS/}).first();
    const popupPromise=context.waitForEvent('page');await aaos.click();const popup=await popupPromise;
    try{await popup.waitForLoadState('domcontentloaded',{timeout:20000});records.push({name:'clinical-source-open',url:popup.url(),title:await popup.title()});}
    catch(error){records.push({name:'clinical-source-open',url:popup.url(),navigationError:String(error)});}
    await popup.close();
    await page.getByRole('tab',{name:'Structure',exact:true}).click();
    await snapshot(page,'09-back-to-structure');
    await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
    await page.getByRole('searchbox',{name:'Search structures'}).fill('cuboid');
    await page.getByRole('button',{name:'Cuboid',exact:true}).click();
    ax=await snapshot(page,'pre-isolate',false);
    if(!ax.includes('button "Isolate I"'))throw new Error('Isolate control missing');
    await page.getByRole('button',{name:'Isolate I',exact:true}).click();
    await page.getByRole('searchbox',{name:'Search structures'}).fill('abductor');
    await page.getByRole('button',{name:'Abductor hallucis',exact:true}).click();
    await page.getByRole('button',{name:'Focus F',exact:true}).click();
    await page.waitForTimeout(800);
    await snapshot(page,'10-focus-after-isolation');
    await page.getByRole('button',{name:'Reset atlas',exact:true}).click();
    await page.setViewportSize({width:390,height:844});
    ax=await snapshot(page,'narrow-start',false);
    if(!ax.includes('button "Toggle anatomy panel"'))throw new Error('Narrow anatomy toggle missing');
    await page.getByRole('button',{name:'Toggle anatomy panel',exact:true}).click();
    await page.getByRole('searchbox',{name:'Search structures'}).fill('abductor');
    await page.getByRole('button',{name:'Abductor hallucis',exact:true}).click();
    ax=await snapshot(page,'11-narrow-selection');
    if(!ax.includes('button "Toggle details panel"'))throw new Error('Narrow details toggle missing');
    await page.getByRole('button',{name:'Toggle details panel',exact:true}).click();
    await snapshot(page,'12-narrow-details');
    await fs.writeFile(path.join(out,'browser-results.json'),JSON.stringify({browser:browser.version(),records,errors},null,2));
  }finally{if(browser)await browser.close();await server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
