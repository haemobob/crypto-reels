import {AbsoluteFill} from 'remotion';
import captions from '../../../episodes/dua-sentuhan/captions.json';
import config from '../../../episodes/dua-sentuhan/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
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

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene};
export default episode;
