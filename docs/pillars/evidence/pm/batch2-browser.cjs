const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
(async () => {
  const root = path.resolve(__dirname, '../../../..');
  const { createServer } = await import('file:///C:/DEV/Leg/node_modules/vite/dist/node/index.js');
  const server = await createServer({ root, configFile: false, base: './', cacheDir: path.join(root, 'output/pillars/pm/batch2-cache'), server: { host: '127.0.0.1', port: 5188, strictPort: true } });
  const results = [], errors = [];
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ headless: true, executablePath: 'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto('http://127.0.0.1:5188/');
    await page.locator('#model-badge').filter({ hasText: 'CC BY-SA' }).waitFor({ timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    const catalogue = await page.evaluate(async () => {
      const resource = performance.getEntriesByType('resource').find(e => new URL(e.name).pathname === '/src/catalogue.ts');
      return (await import(resource.name)).catalogue;
    });
    await page.evaluate(async () => {
      const resource = performance.getEntriesByType('resource').find(e => new URL(e.name).pathname === '/src/viewer.ts');
      const { AtlasViewer } = await import(resource.name);
      const original = AtlasViewer.prototype.select;
      AtlasViewer.prototype.select = function (...args) { window.pmViewer = this; AtlasViewer.prototype.select = original; return original.apply(this, args); };
    });
    const taught = catalogue.filter(p => p.teachingReferences?.length);
    for (const part of taught) {
      await page.locator('#search').fill(part.id);
      const button = page.locator(`#tree [data-action="select"][data-id="${part.id}"]`);
      await button.focus(); await page.keyboard.press('Enter');
      assert.equal(await button.evaluate(el => el === document.activeElement), true);
      assert.equal(await page.locator('#detail h2').innerText(), part.displayName);
      assert.equal(await page.locator('#structure-tab').getAttribute('aria-selected'), 'true');
      assert.equal(await page.locator('.coverage-note p').innerText(), part.coverage);
      const links = await page.locator('.anatomy-references a').evaluateAll(nodes => nodes.map(n => ({ href: n.getAttribute('href'), target: n.target, rel: n.rel })));
      assert.deepEqual(links.map(link => link.href), part.teachingReferences.map(ref => ref.url));
      assert.ok(links.every(link => link.href.startsWith('https://') && link.target === '_blank' && link.rel.includes('noopener') && link.rel.includes('noreferrer')));
      await page.locator('.anatomy-references a').first().focus();
      assert.equal(await page.locator('.anatomy-references a').first().evaluate(el => el === document.activeElement), true);
      results.push({ check: 'teaching, coverage, references and keyboard selection', id: part.id, references: links.length, passed: true });
    }
    await page.locator('#search').fill('tibia');
    await page.locator('#tree [data-action="select"][data-id="tibia"]').click();
    assert.equal(await page.locator('.coverage-note,.anatomy-references').count(), 0);
    results.push({ check: 'ordinary entries omit empty coverage and reference sections', passed: true });

    if (catalogue.some(p => p.id === 'plantar_interossei')) {
      await page.locator('#search').fill('plantar_interossei');
      await page.locator('#tree [data-action="select"][data-id="plantar_interossei"]').click();
      await page.locator('.viewport-toolbar [data-action="isolate"]').click();
      await page.getByRole('button', { name: 'Sole', exact: true }).click();
      await page.locator('.viewport-toolbar [data-action="focus"]').click();
      const pickedPoint = await page.evaluate(() => {
        const viewer = window.pmViewer, piece = viewer.pieces.get('plantar_interossei');
        const mesh = piece.mesh, positions = mesh.geometry.attributes.position, index = mesh.geometry.index;
        const rect = viewer.renderer.domElement.getBoundingClientRect();
        mesh.updateMatrixWorld(true); viewer.camera.updateMatrixWorld(true);
        for (let face = 0; face < (index?.count || positions.count); face += 9) {
          const point = mesh.position.clone().set(0, 0, 0);
          for (let corner = 0; corner < 3; corner++) point.add(mesh.position.clone().fromBufferAttribute(positions, index ? index.getX(face + corner) : face + corner));
          mesh.localToWorld(point.multiplyScalar(1 / 3)); point.project(viewer.camera);
          const x = (point.x * .5 + .5) * rect.width, y = (-point.y * .5 + .5) * rect.height;
          if (x > 90 && x < rect.width - 90 && y > 130 && y < rect.height - 90 && Math.abs(point.z) < 1) return { x, y };
        }
        throw new Error('No usable projected source face');
      });
      await page.locator('#detail [data-action="clear"]').click();
      await page.locator('#viewport canvas').click({ position: pickedPoint });
      assert.equal(await page.locator('#detail h2').innerText(), 'Plantar interossei of foot');
      const visible = await page.evaluate(() => [...window.pmViewer.pieces].filter(([, p]) => p.mesh.visible).map(([id]) => id));
      assert.deepEqual(visible, ['plantar_interossei']);
      await page.locator('#toast').waitFor({ state: 'hidden' });
      await page.screenshot({ path: path.join(__dirname, 'batch2-plantar-picked.png') });
      results.push({ check: 'new source group is visible, focused from Sole, and picked on canvas', passed: true });
    }

    await page.locator('.viewport-toolbar [data-action="reset"]').click();
    await page.locator('#search').fill('foot_lumbricals');
    await page.locator('#tree [data-action="select"][data-id="foot_lumbricals"]').click();
    for (const width of [1440, 1366, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      if (width < 1000 && !(await page.locator('.workspace').evaluate(el => el.classList.contains('show-right'))))
        await page.getByRole('button', { name: 'Toggle details panel', exact: true }).click();
      await page.locator('.coverage-note').scrollIntoViewIfNeeded();
      const bounds = await page.evaluate(() => ({ viewport: innerWidth, page: document.documentElement.scrollWidth, detail: document.querySelector('#detail').clientWidth, detailContent: document.querySelector('#detail').scrollWidth }));
      assert.ok(bounds.page <= bounds.viewport, `page overflow at ${width}`);
      assert.ok(bounds.detailContent <= bounds.detail + 1, `detail overflow at ${width}`);
      results.push({ check: 'long coverage/reference panel fits', width, passed: true, bounds });
      if (width === 1440 || width === 320) await page.screenshot({ path: path.join(__dirname, `batch2-coverage-${width}.png`) });
    }
    assert.deepEqual(errors, []);
    const report = { date: new Date().toISOString(), browser: browser.version(), catalogueCount: catalogue.length, results, errors };
    await fs.writeFile(path.join(__dirname, 'batch2-browser.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ checks: results.length, catalogueCount: catalogue.length, errors }));
  } finally { if (browser) await browser.close(); await server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
