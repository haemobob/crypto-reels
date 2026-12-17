/**
 * npm run eleven-voices -- "<name>"
 * Finds an ElevenLabs voice by name: your own voices first, then the public Voice Library.
 * Put the voice_id it prints into voice.json (elevenlabs.voiceId). Key from ELEVENLABS_API_KEY or elevenlabs-key.txt.
 */
import {fail, readSecret} from './lib';

const q = process.argv.slice(2).join(' ').trim();
if (!q) fail('Usage: npm run eleven-voices -- "<voice name>"');
const key = readSecret('ELEVENLABS_API_KEY', 'elevenlabs-key.txt');
const get = async <T>(url: string): Promise<T> => {
  const res = await fetch(url, {headers: {'xi-api-key': key}});
  if (!res.ok) fail(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as T;
};

const mine = await get<{voices: Array<{voice_id: string; name: string; category?: string}>}>(`https://api.elevenlabs.io/v2/voices?search=${encodeURIComponent(q)}&page_size=20`);
console.log(`Your voices matching "${q}":`);
for (const v of mine.voices) console.log(`  ${v.voice_id}  ${v.name}  (${v.category ?? 'voice'})`);
if (!mine.voices.length) console.log('  none');

const lib = await get<{voices: Array<{voice_id: string; name: string; language?: string; accent?: string; public_owner_id?: string}>}>(`https://api.elevenlabs.io/v1/shared-voices?search=${encodeURIComponent(q)}&page_size=20`);
console.log(`Voice Library matching "${q}":`);
for (const v of lib.voices) console.log(`  ${v.voice_id}  ${v.name}  ${[v.language, v.accent].filter(Boolean).join(', ')}`);
if (!lib.voices.length) console.log('  none');
