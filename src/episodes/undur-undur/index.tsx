import {AbsoluteFill} from 'remotion';
import captions from '../../../episodes/undur-undur/captions.json';
import config from '../../../episodes/undur-undur/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Overlay} from './Overlay';
import {World} from './World';

const Scene = () => (
  <AbsoluteFill style={{backgroundColor: '#5a2f16'}}>
    <World />
    <Overlay />
  </AbsoluteFill>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene};
export default episode;
