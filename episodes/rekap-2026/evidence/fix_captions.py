"""Re-time phrases that whisper could not match (spoken numbers come back as digits), using the take's own pauses
(silencedetect −38 dB, d 0.12 on voice-cache/rekap-tight.wav) and re-transcribed clips as the phrase bounds.
Words inside a phrase are spread by syllable count. Run after `npm run voice -- rekap-2026 --audio ...`."""
import json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'captions.json')
c = json.load(open(P))
W = c['words']
# (first words of the phrase, phrase start, phrase end)
FIX = [
    ('dua ribu dua puluh enam.', 1.44, 2.45),
    ('Januari sempat sembilan puluh tujuh ribu dolar.', 8.82, 11.11),
    ('Lima Februari, jatuh empat belas persen sehari.', 11.54, 14.24),
    ('Nilainya:', 14.62, 15.20),
    ('minus empat puluh delapan.', 15.34, 16.79),
    ('IHSG,', 17.32, 18.17),
    ('mirip.', 18.43, 18.78),
    ('S&P lima ratus:', 43.63, 44.80),
    ('plus tujuh.', 44.95, 45.59),
]
syl = lambda t: max(1, len(re.findall(r'[aiueo]+', t.lower())))
texts = [w['text'] for w in W]
for phrase, a, b in FIX:
    toks = phrase.split()
    hits = [i for i in range(len(W)) if texts[i:i + len(toks)] == toks]
    # the earliest occurrence after the previous fix's region is the one meant
    i = next(h for h in hits if W[h]['start'] >= a - 1.6)
    s = [syl(t) for t in toks]; tot = sum(s); t = a
    for k, n in enumerate(s):
        d = (b - a) * n / tot
        W[i + k]['start'], W[i + k]['end'] = round(t, 3), round(t + d, 3)
        t += d
# cues follow their first word
cue_words = {}
src = open(os.path.join(os.path.dirname(P), 'narration.txt')).read()
order = re.findall(r'\[\[(\w+)\]\]\s*\*?([^\s*]+)', '\n'.join(l for l in src.splitlines() if not l.startswith('#')))
j = 0
for cue, first in order:
    if cue == 'pause': continue
    norm = lambda x: re.sub(r'[^\w&]', '', x)
    while norm(W[j]['text']) != norm(first): j += 1
    c['cues'][cue] = W[j]['start']; j += 1
c['timing'] += '; number phrases re-timed from pauses (evidence/fix_captions.py)'
json.dump(c, open(P, 'w'), indent=2); open(P, 'a').write('\n')
print({k: v for k, v in c['cues'].items()})
