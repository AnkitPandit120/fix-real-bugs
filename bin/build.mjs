import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
await rm(output, { recursive: true, force: true });
await mkdir(output);
await cp(new URL('site/', root), output, { recursive: true });
await cp(new URL('licenses/', root), new URL('licenses/', output), { recursive: true });
await cp(new URL('LICENSE', root), new URL('LICENSE', output));
await writeFile(new URL('.nojekyll', output), '');
console.log('Built ' + fileURLToPath(output));
