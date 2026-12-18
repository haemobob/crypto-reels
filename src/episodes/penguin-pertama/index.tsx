import captions from '../../../episodes/penguin-pertama/captions.json';
import config from '../../../episodes/penguin-pertama/episode.json';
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
  // the name card and the final question read alone
  captionHalo: true,
  captionMute: [
    [T.exit - 4, T.question],
    [T.tanya - 2, T.end + 60],
  ],
};
export default episode;
