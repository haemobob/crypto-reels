import captions from '../../../episodes/lampu-umpan/captions.json';
import config from '../../../episodes/lampu-umpan/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Film} from './Film';
import {Sound} from './Sound';
import {Cover} from './Cover';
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
  // The name card reads alone, and so does the final question.
  captionMute: [
    [T.skema0 - 4, T.mirror],
    [T.question, T.end + 60],
  ],
};
export default episode;
