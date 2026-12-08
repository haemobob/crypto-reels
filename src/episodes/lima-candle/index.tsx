import captions from '../../../episodes/lima-candle/captions.json';
import config from '../../../episodes/lima-candle/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Film} from './Film';
import {Sound} from './Sound';

const Scene = () => (
  <>
    <Film />
    <Sound />
  </>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true, Cover};
export default episode;
