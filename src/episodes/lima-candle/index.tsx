import captions from '../../../episodes/lima-candle/captions.json';
import config from '../../../episodes/lima-candle/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Film} from './Film';

const Scene = () => <Film />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true};
export default episode;
