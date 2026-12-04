import captions from '../../../episodes/seratus-juta-pertama/captions.json';
import config from '../../../episodes/seratus-juta-pertama/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Film, OFF_WHITE} from './Film';
import {Sound} from './Sound';

const Scene = () => (
  <>
    <Film />
    <Sound />
  </>
);

const episode: EpisodeModule = {
  config: config as EpisodeConfig,
  captions: captions as Captions,
  Scene,
  Cover,
  // The off-white payoff: the white logo steps out (the caption track reads on both grounds).
  logoHide: [OFF_WHITE],
};
export default episode;
