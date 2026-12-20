import captions from '../../../episodes/monte-carlo/captions.json';
import config from '../../../episodes/monte-carlo/episode.json';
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
  // the name card and the closing question read alone
  captionMute: [
    [T.monte1 - 4, T.mirror],
    [T.tanya - 2, T.end + 60],
  ],
};
export default episode;
