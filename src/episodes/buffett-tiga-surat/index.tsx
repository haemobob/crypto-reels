import {AbsoluteFill} from 'remotion';
import captions from '../../../episodes/buffett-tiga-surat/captions.json';
import config from '../../../episodes/buffett-tiga-surat/episode.json';
import {Ground} from '../../components/Ground';
import {Headline} from '../../components/Headline';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';

const Scene = () => (
  <Ground polarity="navy">
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 90px'}}>
      <Headline>buffett-tiga-surat</Headline>
    </AbsoluteFill>
  </Ground>
);

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene};
export default episode;
