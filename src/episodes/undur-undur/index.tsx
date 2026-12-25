import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from '../../../episodes/undur-undur/captions.json';
import config from '../../../episodes/undur-undur/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Overlay} from './Overlay';
import {Sound} from './Sound';
import {World} from './World';

const Scene = () => (
  <AbsoluteFill style={{backgroundColor: '#5a2f16'}}>
    <World />
    <Overlay />
    <Sound />
  </AbsoluteFill>
);

/** The original score (scripts/score-undur-undur.ts), across the whole Reel: its last chord rings out under the outro. */
const Soundtrack = () => <Audio src={staticFile('episodes/undur-undur/score.mp3')} />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, Soundtrack, Cover};
export default episode;
