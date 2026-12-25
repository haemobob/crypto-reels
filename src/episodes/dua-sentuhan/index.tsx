import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from '../../../episodes/dua-sentuhan/captions.json';
import config from '../../../episodes/dua-sentuhan/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Overlay} from './Overlay';
import {Sound} from './Sound';
import {World} from './World';

const Scene = () => (
  <AbsoluteFill style={{backgroundColor: '#030a18'}}>
    <World />
    <Overlay />
    <Sound />
  </AbsoluteFill>
);

/** The original score (scripts/score-dua-sentuhan.ts), across the whole Reel: its last chord rings out under the outro. */
const Soundtrack = () => <Audio src={staticFile('episodes/dua-sentuhan/score.mp3')} />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, Soundtrack, Cover};
export default episode;
