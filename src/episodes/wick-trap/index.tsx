import captions from '../../../episodes/wick-trap/captions.json';
import config from '../../../episodes/wick-trap/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Film} from './Film';

const Scene = () => <Film />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true, Cover};
export default episode;
