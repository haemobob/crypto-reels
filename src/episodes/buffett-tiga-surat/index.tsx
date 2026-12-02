import captions from '../../../episodes/buffett-tiga-surat/captions.json';
import config from '../../../episodes/buffett-tiga-surat/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Film} from './Film';
import {T} from './timeline';

const Scene = () => <Film />;

const episode: EpisodeModule = {
  config: config as EpisodeConfig,
  captions: captions as Captions,
  Scene,
  // The off-white "racun tikus" flip: the white logo needs a dark ground, so it steps out.
  logoHide: [[T.rat, T.snap + 8]],
};
export default episode;
