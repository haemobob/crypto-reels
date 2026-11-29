import captions from '../../../episodes/btc-ath-kecewa/captions.json';
import config from '../../../episodes/btc-ath-kecewa/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Film} from './Film';

/** ATH Bitcoin berikutnya: the doubling towers, in the gold city's look with Bitcoin orange (see brief.md). */
const Scene = () => <Film />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true};
export default episode;
