import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from '../../../episodes/rugi-sama/captions.json';
import config from '../../../episodes/rugi-sama/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Sound} from './Sound';
import {Split} from './Split';

/** Wordless split-screen story (no narration, no captions: user request, 29 Nov 2026). */
const Scene = () => (
  <AbsoluteFill>
    <Split />
    <Sound />
  </AbsoluteFill>
);

/** Music across the whole Reel, so the last hit rings out under the logo. */
const Soundtrack = () => <Audio src={staticFile('episodes/rugi-sama/score.mp3')} />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, Soundtrack, logoPlate: false, Cover};
export default episode;
