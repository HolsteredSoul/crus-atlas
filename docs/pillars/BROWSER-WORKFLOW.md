# Working browser workflow for this checkout

Verified by the Visual Design & Usability session on 2026-11-05. Its evidence is
`evidence/visual/capture.cjs`, `measurements.json` and the numbered screenshots.
The recorded browser version is Chromium 153.0.8010.12. An empty browser connector
inventory or an npm registry failure does not mean local browser inspection is
unavailable.

## Use the installed runtime

The CLI attempted to fetch from npm and encountered ENOTFOUND. The working local
alternative is the already installed Playwright library and browser executable:

```js
const { chromium } = require('C:/Users/pierr/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser = await chromium.launch({
  executablePath: 'C:/Users/pierr/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',
  headless: false,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
});
const page = await context.newPage();
```

Run a uniquely named `.cjs` script with Node; wrap asynchronous work in an async
function and close your own context/browser/server in `finally`. A persistent
Node REPL can also retain the browser and page during interactive inspection.
The snippet is a fragment, not a complete script. `capture.cjs` is the working
complete example; adapt it into your own directory rather than running or editing
the visual lead's script. Use headed mode when seeing the live browser helps, or
headless mode for isolated automated captures. Do not use a personal browser profile.

## Serve and inspect

Use the installed Vite `createServer` API with project root `C:/DEV/Leg`, loopback
host `127.0.0.1`, `strictPort: true` and your assigned port: visual 5174, education
5175, anatomy 5176 if needed, engineering 5177, manager 5178. Reuse your own running
server if it already listens. Do not close or reuse another chat's process.

Keep temporary build/cache/profile output in ignored `output/pillars/<pillar>/`;
retain only intentional scripts, compact logs and review evidence in the assigned
`docs/pillars/evidence/<pillar>/` folder. No package installation is necessary.

Navigate to your loopback URL and wait for actual model readiness:

```js
await page.locator('#model-badge').filter({hasText: 'CC BY-SA'}).waitFor({timeout: 45000});
await page.evaluate(() => document.fonts.ready);
const snapshot = await page.locator('body').ariaSnapshot();
```

Inspect current accessible names/DOM before choosing locators. Refresh the snapshot
after significant UI changes. Capture screenshots plus viewport dimensions, browser
version, page errors and the exact flow exercised. Avoid calling DOM inspection a
visual check until the screenshot is actually viewed. Separate optional font-request
failures from application or GLB failures. Software-rendered/headless measurements
are diagnostic observations, not representative-device performance benchmarks.

If local launch is denied, report the exact error and continue source inspection;
do not silently replace the live check with assumed behavior. Normal sandbox/tool
approval rules still apply.

On this host, sandboxed Chromium launch failed, and a browser outside the sandbox
could not reach a server inside it. The verified complete scripts run their own
Vite server and Chromium together in the same approved execution context. Use the
normal tool escalation for that bounded local script when required; do not disable
security controls or expose the server beyond loopback. A persistent Node REPL also
failed module resolution for Education, while its complete `.cjs` script succeeded.
