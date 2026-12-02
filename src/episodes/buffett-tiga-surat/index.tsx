import captions from '../../../episodes/buffett-tiga-surat/captions.json';
import config from '../../../episodes/buffett-tiga-surat/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Film} from './Film';
import {Sound} from './Sound';
import {T} from './timeline';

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
  // The off-white "racun tikus" flip: the white logo needs a dark ground, so it steps out.
  logoHide: [[T.rat, T.snap + 8]],
};
export default episode;
