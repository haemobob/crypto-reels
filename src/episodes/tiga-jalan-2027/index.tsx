import {AbsoluteFill} from 'remotion';
import captions from '../../../episodes/tiga-jalan-2027/captions.json';
import config from '../../../episodes/tiga-jalan-2027/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Overlay} from './Overlay';
import {World} from './World';

const Scene = () => (
  <AbsoluteFill style={{backgroundColor: '#7fb4ee'}}>
    <World />
    <Overlay />
  </AbsoluteFill>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true};
export default episode;
