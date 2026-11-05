const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(String(error)));
    const url = 'https://holsteredsoul.github.io/crus-atlas/';
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('#model-badge').filter({ hasText: 'CC BY-SA' }).waitFor({ timeout: 60000 });
    await page.locator('#search').fill('foot_lumbricals');
    await page.locator('#tree [data-action="select"][data-id="foot_lumbricals"]').click();
    assert.equal(await page.locator('#detail h2').innerText(), 'Lumbricals of foot · partial source');
    assert.match(await page.locator('.coverage-note').innerText(), /does not demonstrate the full four-lumbrical arrangement/);
    assert.equal(await page.locator('.anatomy-references a').count(), 3);
    const response = await context.request.get(url + 'models/right-lower-leg.glb');
    assert.equal(response.status(), 200);
    const hash = crypto.createHash('sha256').update(await response.body()).digest('hex');
    assert.equal(hash, 'a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda');
    assert.deepEqual(errors, []);
    await page.locator('#toast').waitFor({ state: 'hidden', timeout: 10000 });
    await page.screenshot({ path: path.join(__dirname, 'published-batch2.png') });
    const result = { checkedAtUtc: new Date().toISOString(), url, pushedCommit: '313b36685b55aa5395216e2873889afa50c2af27', workflowRun: 'https://github.com/HolsteredSoul/crus-atlas/actions/runs/42041173657', browser: browser.version(), modelSha256: hash, teachingAndCoveragePresent: true, referenceCount: 3, errors };
    await fs.writeFile(path.join(__dirname, 'published-batch2.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
