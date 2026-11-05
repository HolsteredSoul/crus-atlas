const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
(async () => {
  const {createServer} = await import('../../../../node_modules/vite/dist/node/index.js');
  const root = path.resolve(__dirname,'../../../..');
  const transient = path.join(root,'output/pillars/education');
  await fs.mkdir(transient,{recursive:true});
  process.env.TEMP = transient; process.env.TMP = transient;
  const server = await createServer({root, configFile:false, cacheDir:path.join(transient,'vite-cache'),server:{host:'127.0.0.1',port:5175,strictPort:true}});
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({headless:true,executablePath:'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
    const context = await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5175/');
    await page.locator('#model-badge').filter({hasText:'CC BY-SA'}).waitFor({timeout:45000});
    await page.evaluate(()=>document.fonts.ready);
    const snapshot = await page.locator('body').ariaSnapshot();
    await fs.writeFile(path.join(__dirname,'01-initial.yml'),snapshot);
    await page.screenshot({path:path.join(__dirname,'01-initial.png')});
    console.log(snapshot);
  } finally { if(browser) await browser.close(); await server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
