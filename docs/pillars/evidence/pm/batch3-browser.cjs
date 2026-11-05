const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
(async () => {
  const root = path.resolve(__dirname, '../../../..');
  const fingerprints = Object.fromEntries(await Promise.all(['src/main.ts', 'src/style.css'].map(async file => [file, crypto.createHash('sha256').update(await fs.readFile(path.join(root, file))).digest('hex')])));
  const { createServer } = await import('file:///C:/DEV/Leg/node_modules/vite/dist/node/index.js');
  const server = await createServer({ root, configFile: false, cacheDir: path.join(root, 'output/pillars/pm/batch3-cache'), server: { host: '127.0.0.1', port: 5188, strictPort: true } });
  const results = [], errors = [];
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
    for (const width of [320, 390, 768, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(String(error)));
      await page.goto('http://127.0.0.1:5188/', { waitUntil: 'domcontentloaded' });
      await page.locator('#model-badge').filter({ hasText: 'CC BY-SA' }).waitFor({ timeout: 60000 });
      const visibleFocus = async () => {
        const state = await page.evaluate(() => {
          const el = document.activeElement, r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return { tag: el.tagName, inert: !!el.closest('[inert]'), hidden: !!el.closest('[hidden]'), sized: r.width > 0 && r.height > 0, unobscured: hit === el || el.contains(hit) };
        });
        assert.notEqual(state.tag, 'BODY'); assert.equal(state.inert, false); assert.equal(state.hidden, false); assert.equal(state.sized, true); assert.equal(state.unobscured, true);
      };
      await page.locator('#viewport canvas').focus();
      await page.keyboard.press('/');
      assert.equal(await page.locator('#search').evaluate(el => document.activeElement === el), true);
      await visibleFocus();
      await page.locator('#search').fill('tibia');
      await page.locator('#tree [data-action="select"][data-id="tibia"]').focus();
      await page.keyboard.press('Enter');
      if (!(await page.locator('#details-panel').isVisible())) await page.locator('[data-action="right-panel"]').click();
      assert.equal(await page.locator('#detail h2').innerText(), 'Tibia');
      if (width <= 1000) { await visibleFocus(); await page.keyboard.press('Escape'); await visibleFocus(); }
      results.push({ check: 'Search opens a visible field and structure reading is reachable', width, pass: true });
      for (const id of ['plantar_fasciopathy', 'soleus_strain']) {
        await page.locator(`.condition-chip[data-id="${id}"]`).click();
        const title = await page.locator('#detail h2').innerText();
        assert.equal(await page.locator('#clinical-tab').getAttribute('aria-selected'), 'true');
        if (width <= 1000) {
          await visibleFocus();
          for (let step = 0; step < 5; step++) { await page.keyboard.press('Tab'); await visibleFocus(); }
          const position = await page.locator('#detail').evaluate(el => { el.scrollTop = 400; return el.scrollTop; });
          assert.ok(position > 0);
          await page.locator('[data-action="right-panel"]').click();
          await page.locator('.return-to-notes').click();
          assert.equal(await page.locator('#detail h2').innerText(), title);
          assert.ok(Math.abs(await page.locator('#detail').evaluate(el => el.scrollTop) - position) <= 2, 'notes scroll was not restored');
          if (width === 390 && id === 'plantar_fasciopathy') {
            await page.locator('#structure-tab').click();
            await page.locator('[data-action="right-panel"]').click();
            await page.locator('.return-to-notes').click();
            assert.equal(await page.locator('#clinical-tab').getAttribute('aria-selected'), 'true');
            assert.equal(await page.locator('#detail h2').innerText(), title);
            assert.ok(Math.abs(await page.locator('#detail').evaluate(el => el.scrollTop) - position) <= 2, 'scroll lost across structure/clinical handoff');
            results.push({ check: 'nonzero notes scroll survives structure view and hidden-panel return', width, pass: true });
          }
        }
        await page.locator('#detail [data-action="locate"]').click();
        if (width <= 1000) {
          assert.equal(await page.locator('#details-panel').isVisible(), false);
          assert.equal(await page.locator('#viewport canvas').evaluate(el => document.activeElement === el), true);
          await visibleFocus();
          await page.locator('.return-to-notes').focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.locator('#detail h2').innerText(), title);
          assert.equal(await page.locator('#clinical-tab').getAttribute('aria-selected'), 'true');
          await page.keyboard.press('Escape');
          await visibleFocus();
          assert.equal(await page.locator('.return-to-notes').isVisible(), true);
        } else assert.equal(await page.locator('#details-panel').isVisible(), true);
        results.push({ check: 'clinical Locate, return, retained context and scroll', width, id, pass: true });
      }
      const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
      assert.ok(dimensions.document <= dimensions.viewport + 1);
      if (width === 390 || width === 1440) { await page.locator('#toast').waitFor({ state: 'hidden' }); await page.screenshot({ path: path.join(__dirname, `batch3-locate-${width}.png`) }); }
      if (width === 768) {
        await page.locator('.return-to-notes').focus();
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForTimeout(120); await visibleFocus();
        assert.equal(await page.locator('.center-panel').evaluate(el => el.inert), false);
        await page.setViewportSize({ width: 768, height: 900 });
        await page.waitForTimeout(120); await page.keyboard.press('/');
        await page.setViewportSize({ width: 320, height: 900 });
        await page.waitForTimeout(120); await visibleFocus();
        results.push({ check: 'resize recovers focus when return control and Search become hidden', pass: true });
      }
      await context.close();
    }
    assert.deepEqual(errors, []);
    for (const [file, expected] of Object.entries(fingerprints)) assert.equal(crypto.createHash('sha256').update(await fs.readFile(path.join(root, file))).digest('hex'), expected, 'Production file changed during acceptance: ' + file);
    const report = { checkedAtUtc: new Date().toISOString(), browser: browser.version(), fingerprints, results, errors };
    await fs.writeFile(path.join(__dirname, 'batch3-browser.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ checks: results.length, errors }));
  } finally { await browser?.close(); await server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
