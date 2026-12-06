import captions from '../../../episodes/cetak-uang/captions.json';
import config from '../../../episodes/cetak-uang/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Film} from './Film';
import {Sound} from './Sound';
import {Cover} from './Cover';

const Scene = () => (
  <>
    <Film />
    <Sound />
  </>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true, Cover};
export default episode;
