import {AbsoluteFill} from 'remotion';
import captions from '../../../episodes/rekap-2026/captions.json';
import config from '../../../episodes/rekap-2026/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {colors} from '../../theme/colors';
import {Race} from './Race';
import {Sound} from './Sound';

/** Wordless chart race (no narration, no captions: user direction, 22 Dec 2026). */
const Scene = () => (
  <AbsoluteFill style={{backgroundColor: colors.bg}}>
    <Race />
    <Sound />
  </AbsoluteFill>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene};
export default episode;
