import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const server = await createServer({
  root,
  configFile: false,
  base: './',
  cacheDir: fileURLToPath(new URL('../../../../output/pillars/education/vite-cache/', import.meta.url)),
  server: { host: '127.0.0.1', port: 5175, strictPort: true },
});
await server.listen();
server.printUrls();
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
  await server.close();
  process.exit(0);
});
