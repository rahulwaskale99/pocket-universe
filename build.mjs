import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const src = new URL('src/', root);
const read = file => readFileSync(new URL(file, src), 'utf8').replaceAll('\r\n', '\n');

// Embed the shaders and styles so the same file works over HTTPS and offline.
const shaders = Object.fromEntries(
  readdirSync(src)
    .filter(file => file.endsWith('.glsl'))
    .sort()
    .map(file => [file.slice(0, -5), read(file)])
);
const scripts = ['render.js', 'points.js', 'sound.js', 'ui.js']
  .map(read)
  .join('\n')
  .replace('__SHADERS__', () => JSON.stringify(shaders));

const app = read('layout.html')
  .replace('/*CSS*/', () => read('style.css'))
  .replace('<!--SCRIPTS-->', () => '<script>\n' + scripts + '\n</script>');
writeFileSync(new URL('index.html', root), app);
