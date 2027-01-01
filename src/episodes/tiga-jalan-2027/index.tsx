import {AbsoluteFill, Audio, staticFile} from 'remotion';
import captions from '../../../episodes/tiga-jalan-2027/captions.json';
import config from '../../../episodes/tiga-jalan-2027/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {Overlay} from './Overlay';
import {Sound} from './Sound';
import {World} from './World';

const Scene = () => (
  <AbsoluteFill style={{backgroundColor: '#7fb4ee'}}>
    <World />
    <Overlay />
    <Sound />
  </AbsoluteFill>
);

/** The original score (scripts/score-tiga-jalan-2027.ts), across the whole Reel: its last chord rings out under the outro. */
const Soundtrack = () => <Audio src={staticFile('episodes/tiga-jalan-2027/score.mp3')} />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, Soundtrack, Cover, logoPlate: true};
export default episode;
