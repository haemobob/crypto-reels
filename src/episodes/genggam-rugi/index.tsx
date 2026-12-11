import captions from '../../../episodes/genggam-rugi/captions.json';
import config from '../../../episodes/genggam-rugi/episode.json';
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
  // The name card reads alone (the caption would spell "loss aversion" under it), and so does the final question
  // (from "Kalau"; "tanya satu hal" still reads as captions before it).
  captionMute: [
    [T.loss - 4, T.rugi0],
    [T.kalau - 2, T.end + 60],
  ],
};
export default episode;
