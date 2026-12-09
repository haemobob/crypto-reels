import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from '../../../episodes/gaji-masuk/captions.json';
import config from '../../../episodes/gaji-masuk/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Film} from './Film';
import {Sound} from './Sound';

/** Wordless split-screen story, the sequel to rugi-sama (no narration, no captions: user request, 9 Dec 2026). */
const Scene = () => (
  <AbsoluteFill>
    <Film />
    <Sound />
  </AbsoluteFill>
);

/** Music across the whole Reel, so the last hit rings out under the logo. */
const Soundtrack = () => <Audio src={staticFile('episodes/gaji-masuk/score.mp3')} />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, Soundtrack, logoPlate: false, Cover};
export default episode;
