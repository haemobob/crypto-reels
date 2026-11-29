import captions from '../../../episodes/btc-ath-kecewa/captions.json';
import config from '../../../episodes/btc-ath-kecewa/episode.json';
import type {EpisodeModule} from '../../lib/episode-module';
import type {Captions, EpisodeConfig} from '../../lib/types';
import {Cover} from './Cover';
import {ValleyFilm} from './ValleyFilm';

/** ATH Bitcoin berikutnya: the bouncing Bitcoin in a bright low-poly valley (see brief.md). */
const Scene = () => <ValleyFilm />;

const episode: EpisodeModule = {config: config as EpisodeConfig, captions: captions as Captions, Scene, logoPlate: true, Cover};
export default episode;
