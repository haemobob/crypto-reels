/**
 * npx tsx scripts/quick-stills.ts <composition id> <out dir> <frames a,b,c | a-b/step> [scale 0.4] [parallel 3]
 * Fast look checks while building: renders small frames on pages that stay open (a 3D scene takes far longer to load
 * than to draw) and tiles them. `a-b/step` samples a range; reports the time per frame.
 */
import {bundle} from '@remotion/bundler';
import {openBrowser, renderFrames, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ffmpegBin, p, run} from './lib';

const [id, out, list, scaleArg, parArg] = process.argv.slice(2);
const scale = Number(scaleArg ?? 0.4);
mkdirSync(out, {recursive: true});
const range = list.match(/^(\d+)-(\d+)\/(\d+)$/)?.slice(1).map(Number);
const frames = range ? Array.from({length: Math.floor((range[1] - range[0]) / range[2]) + 1}, (_, i) => range[0] + i * range[2]) : list.split(',').map(Number);
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: p('src', 'index.ts')});
const chromiumOptions = {gl: (process.env.REMOTION_GL as 'swangle' | undefined) ?? (process.platform === 'linux' ? 'swangle' : 'angle')} as const;
const browser = await openBrowser('chrome', {chromiumOptions, browserExecutable: process.env.REMOTION_BROWSER ?? null});
const inputProps = {episodeId: id};
const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser});
console.log(`bundle ${((Date.now() - t0) / 1000).toFixed(0)} s`);
const files = frames.map((f) => path.join(out, `q-${String(f).padStart(5, '0')}.jpeg`));
let next = 0;
const worker = async () => {
  while (next < frames.length) {
    const i = next++;
    const t = Date.now();
    await renderStill({serveUrl, composition, frame: frames[i], output: files[i], inputProps, scale, imageFormat: 'jpeg', jpegQuality: 88, puppeteerInstance: browser, chromiumOptions, onBrowserLog: (l) => l.type === 'error' && console.log(l.text.slice(0, 400)), timeoutInMilliseconds: 120000});
    console.log(`f${frames[i]} ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
};
if (range) {
  const t = Date.now();
  await renderFrames({serveUrl, composition, inputProps, scale, imageFormat: 'jpeg', jpegQuality: 88, puppeteerInstance: browser, chromiumOptions, concurrency: Number(parArg ?? 3), frameRange: [range[0], range[1]], everyNthFrame: range[2], muted: true, outputDir: null, onStart: () => undefined, onFrameUpdate: () => undefined, onFrameBuffer: (buffer, f) => writeFileSync(path.join(out, `q-${String(f).padStart(5, '0')}.jpeg`), buffer), onBrowserLog: (l) => l.type === 'error' && console.log(l.text.slice(0, 400)), timeoutInMilliseconds: 120000});
  console.log(`${frames.length} frames, ${((Date.now() - t) / 1000 / frames.length).toFixed(1)} s each`);
} else await Promise.all(Array.from({length: Number(parArg ?? 3)}, worker));
await browser.close({silent: true});
const cols = Math.min(files.length > 12 ? 9 : 6, files.length);
const rows = Math.ceil(files.length / cols);
const w = files.length > 12 ? 220 : 330;
const h = Math.round((w * composition.height) / composition.width / 2) * 2;
const cells = files.map((_, i) => `[${i}:v]scale=${w}:${h},drawtext=text='f${frames[i]}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6[v${i}]`);
const pads = Array.from({length: cols * rows - files.length}, (_, i) => `color=c=0x222222:s=${w}x${h}:d=1[p${i}]`);
const all = [...files.map((_, i) => `[v${i}]`), ...pads.map((_, i) => `[p${i}]`)];
const layout = all.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
run(ffmpegBin(), ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', [...cells, ...pads, all.length > 1 ? `${all.join('')}xstack=inputs=${all.length}:layout=${layout}[o]` : `${all[0]}null[o]`].join(';'), '-map', '[o]', '-frames:v', '1', path.join(out, 'sheet.jpg')]);
console.log(path.join(out, 'sheet.jpg'));
