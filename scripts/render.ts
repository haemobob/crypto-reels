/**
 * npm run render -- <id>
 * Renders output/<id>.mp4 (H.264 + AAC), normalises loudness to -14 LUFS with true peak under -1 dBTP, then validates it.
 * Warns, but still renders, while the audits in qa-report.md are not both PASS.
 */
import {rmSync} from 'node:fs';
import {auditStatus} from './audit';
import {p, remotion, requireEpisodeId} from './lib';
import {normalise} from './normalise';
import {validate} from './validate';

const id = requireEpisodeId();
const audit = auditStatus(id);
if (audit.retention !== 'PASS' || audit.visual !== 'PASS')
  console.warn(`⚠ Audits not passed (retention: ${audit.retention}, visual: ${audit.visual}). This render is not final.`);

// Lossless intermediate: Remotion's chunked AAC can leave a click at a chunk seam (rekap-2026, 22 Dec 2026: a +4,6 dBFS
// spike at 5,86 s that the WAV mix of the same film didn't have), and the loudness pass re-encodes the audio anyway.
const raw = p('output', `${id}.raw.mkv`);
const final = p('output', `${id}.mp4`);
remotion(['render', p('src', 'index.ts'), id, raw, '--codec', 'h264', '--audio-codec', 'pcm-16', '--log', process.env.RENDER_LOG ?? 'error']);

normalise(raw, final);
rmSync(raw);

const {problems} = validate(id);
if (problems.length) {
  console.error(problems.map((x) => `✖ ${x}`).join('\n'));
  process.exit(1);
}
console.log(`✔ output/${id}.mp4 rendered, normalised to -14 LUFS and validated`);
