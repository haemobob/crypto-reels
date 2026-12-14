import captions from '../../../episodes/alarm-palsu/captions.json';
import config from '../../../episodes/alarm-palsu/episode.json';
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
  // The name card reads alone, and so does the final question.
  captionMute: [
    [T.fud - 4, T.mirror],
    [T.question, T.end + 60],
  ],
};
export default episode;
