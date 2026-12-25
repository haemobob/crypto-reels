import {renameSync} from 'node:fs';
import {ffmpegBin, run} from './lib';

/** Writes `final` from the lossless-audio film `raw`: loudness -14 LUFS, true peak under -1 dBTP, video copied untouched. */
export const normalise = (raw: string, final: string) => {
  // Two-pass loudnorm: measure, then apply with the measured values.
  // TP aims at -1.5 because AAC encoding adds a few tenths of overshoot; the result lands under -1 dBTP.
  const target = 'I=-14:TP=-1.5:LRA=11';
  const measure = run(ffmpegBin(), ['-hide_banner', '-i', raw, '-af', `loudnorm=${target}:print_format=json`, '-f', 'null', '-'], {quiet: true});
  const json = measure.match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!json) throw new Error('Could not read loudnorm measurements from ffmpeg');
  const stats = JSON.parse(json[0]) as Record<string, string>;
  const filter = `loudnorm=${target}:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true`;
  const tmp = `${final}.norm.mp4`;
  run(ffmpegBin(), ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', filter, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp]);
  renameSync(tmp, final);
};
