// Independent PM acceptance for the first bounded improvement batch.
const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const root = path.resolve(__dirname, '../../../..');
  const temp = path.join(root, 'output/pillars/pm');
  await fs.mkdir(temp, { recursive: true });
  const { createServer } = await import('file:///C:/DEV/Leg/node_modules/vite/dist/node/index.js');
  const server = await createServer({ root, configFile: false, base: './', cacheDir: path.join(temp, 'vite-cache'), server: { host: '127.0.0.1', port: 5178, strictPort: true } });
  const results = [], errors = [];
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto('http://127.0.0.1:5178/');
    await page.locator('#model-badge').filter({ hasText: 'CC BY-SA' }).waitFor({ timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    await fs.writeFile(path.join(temp, 'initial.yml'), await page.locator('body').ariaSnapshot());
    // Capture the actual viewer once, restoring its method immediately.
    await page.evaluate(async () => {
      const { AtlasViewer } = await import('/src/viewer.ts');
      const original = AtlasViewer.prototype.select;
      AtlasViewer.prototype.select = function (...args) {
        window.pmViewer = this;
        AtlasViewer.prototype.select = original;
        return original.apply(this, args);
      };
    });
    const selectTibia = page.locator('#tree [data-action="select"][data-id="tibia"]');
    await selectTibia.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#detail h2').innerText(), 'Tibia');
    assert.equal(await selectTibia.evaluate(el => el === document.activeElement), true, 'selection should retain focus');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#tree [data-action="visibility"][data-id="tibia"]').evaluate(el => el === document.activeElement), true, 'Tab should advance to adjacent visibility control');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#tree [data-action="visibility"][data-id="tibia"]').evaluate(el => el === document.activeElement), true, 'visibility rerender should retain focus');
    await page.keyboard.press('Enter');
    const bones = page.locator('#tree [data-action="system"][data-id="bone"]');
    await bones.focus();
    await page.keyboard.press('Enter');
    assert.equal(await bones.getAttribute('aria-expanded'), 'false');
    assert.equal(await bones.evaluate(el => el === document.activeElement), true, 'collapse should retain focus');
    await page.keyboard.press('Enter');
    assert.equal(await bones.getAttribute('aria-expanded'), 'true');
    assert.equal(await bones.evaluate(el => el === document.activeElement), true, 'expand should retain focus');
    results.push({ check: 'tree keyboard selection, visibility, collapse and expand', passed: true });

    await page.locator('#detail [data-action="isolate"]').click();
    await page.locator('.viewport-toolbar [data-action="hide"]').click();
    assert.match(await page.locator('#part-count').innerText(), /^0 \/ 94 visible$/);
    await page.keyboard.press('f');
    await page.waitForFunction(() => document.querySelector('#part-count').textContent === '1 / 94 visible');
    assert.equal(await page.locator('#tree [data-action="select"][data-id="tibia"]').evaluate(el => el.closest('.part-row').classList.contains('is-hidden')), false);
    assert.equal(await page.locator('#tree [data-action="visibility"][data-id="tibia"]').getAttribute('aria-label'), 'Hide Tibia');
    await page.locator('.viewport-toolbar [data-action="hide"]').click();
    await page.locator('.viewport-toolbar [data-action="focus"]').click();
    await page.waitForFunction(() => document.querySelector('#part-count').textContent === '1 / 94 visible');
    assert.equal(await page.locator('.viewport-toolbar [data-action="focus"]').evaluate(el => el === document.activeElement), true, 'tree rerender must not steal toolbar focus');
    await page.locator('.viewport-toolbar [data-action="reset"]').click();
    assert.equal(await page.locator('#part-count').innerText(), '69 / 94 visible');
    results.push({ check: 'hide/isolate/focus synchronization, keyboard and toolbar, reset', passed: true });

    await page.locator('#tree [data-action="select"][data-id="cuboid"]').click();
    await page.locator('.viewport-toolbar [data-action="isolate"]').click();
    await page.locator('#tree [data-action="select"][data-id="abductor_hallucis"]').click();
    await page.locator('.viewport-toolbar [data-action="focus"]').click();
    const visible = await page.evaluate(() => [...window.pmViewer.pieces].filter(([, piece]) => piece.mesh.visible).map(([id]) => id).sort());
    assert.deepEqual(visible, ['abductor_hallucis', 'cuboid']);
    assert.equal(await page.locator('#part-count').innerText(), '2 / 94 visible');
    results.push({ check: 'focus reveals a different selected part inside existing isolation', passed: true, visible });
    await page.locator('.viewport-toolbar [data-action="reset"]').click();

    for (const width of [320, 375, 390, 1366, 1440]) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      for (const mode of ['compartment', 'hierarchical', 'inventory']) {
        await page.locator('#explode-mode').selectOption(mode);
        await page.locator('#explode').focus();
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.locator('#explode-value').innerText(), '1%');
        await page.locator('[data-action="reassemble"]').click();
        assert.equal(await page.locator('#explode-value').innerText(), '0%');
      }
      const bounds = await page.evaluate(() => {
        const selectors = ['.explode-controls', '#explode-mode', '#explode', '[data-action="reassemble"]'];
        return { innerWidth, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, controls: selectors.map(selector => { const r = document.querySelector(selector).getBoundingClientRect(); return { selector, left: r.left, right: r.right, width: r.width }; }) };
      });
      assert.ok(bounds.scrollWidth <= bounds.innerWidth, `page overflow at ${width}`);
      assert.ok(bounds.controls.every(r => r.left >= 0 && r.right <= bounds.innerWidth), `controls outside viewport at ${width}`);
      results.push({ check: `explode controls at ${width}px`, passed: true, bounds });
      if (width === 320 || width === 1440) await page.screenshot({ path: path.join(__dirname, `accepted-${width}.png`) });
    }
    assert.deepEqual(errors, [], 'no browser exceptions');
    const report = { date: new Date().toISOString(), browser: browser.version(), results, errors, scope: 'Local Chromium functional and layout checks; not clinical validation or representative-device performance.' };
    await fs.writeFile(path.join(__dirname, 'acceptance.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: results.length, browser: report.browser, errors }));
  } finally {
    if (browser) await browser.close();
    await server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
