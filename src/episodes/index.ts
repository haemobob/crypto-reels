import type {EpisodeModule} from '../lib/episode-module';
import pipelineTest from './pipeline-test';
import btcMirip2023 from './btc-mirip-2023';
import liquidationHeatmap from './liquidation-heatmap';
import blackrockTokenisasi from './blackrock-tokenisasi';
import bitcoinShutdown from './bitcoin-shutdown';
import jpmorganBitcoin from './jpmorgan-bitcoin';
import kamusSmc from './kamus-smc';
import semuaMerah from './semua-merah';
import btcUlang2021 from './btc-ulang-2021';
import trader1Persen from './trader-1-persen';
import nggakNyerahLoop from './nggak-nyerah-loop';
import bearTrap2026 from './bear-trap-2026';
import pocBitcoin from './poc-bitcoin';
import bentukVolume from './bentuk-volume';
import satuMeja from './satu-meja';
import mulaiKonsisten from './mulai-konsisten';
import dompetSatoshi from './dompet-satoshi';
import tigaHammer from './tiga-hammer';
import lantaiHammer from './lantai-hammer';
import burryNvidia from './burry-nvidia';
import emasBankSentral from './emas-bank-sentral';
import btcAthKecewa from './btc-ath-kecewa';
import wickTrap from './wick-trap';
import rugiSama from './rugi-sama';
import jamSiklus from './jam-siklus';
import saham23Jam from './saham-23-jam';
import buffettTigaSurat from './buffett-tiga-surat';
import seratusJutaPertama from './seratus-juta-pertama';
import yakinBukanAman from './yakin-bukan-aman';
import candlePertama from './candle-pertama';
import cetakUang from './cetak-uang';
import limaCandle from './lima-candle';
import gajiMasuk from './gaji-masuk';
import genggamRugi from './genggam-rugi';
import lampuUmpan from './lampu-umpan';
import ikutDepan from './ikut-depan';
import alarmPalsu from './alarm-palsu';
import penguinPertama from './penguin-pertama';
import monteCarlo from './monte-carlo';
import rekap2026 from './rekap-2026';
import duaSentuhan from './dua-sentuhan';
import undurUndur from './undur-undur';
import tigaJalan2027 from './tiga-jalan-2027';
import satuAngka from './satu-angka';
// @episodes-import (scripts/new-episode.ts adds imports above this line)

export const episodes: Record<string, EpisodeModule> = {
  // @episodes-entry (scripts/new-episode.ts adds entries below this line)
  'satu-angka': satuAngka,
  'tiga-jalan-2027': tigaJalan2027,
  'undur-undur': undurUndur,
  'dua-sentuhan': duaSentuhan,
  'rekap-2026': rekap2026,
  'monte-carlo': monteCarlo,
  'penguin-pertama': penguinPertama,
  'alarm-palsu': alarmPalsu,
  'ikut-depan': ikutDepan,
  'lampu-umpan': lampuUmpan,
  'genggam-rugi': genggamRugi,
  'gaji-masuk': gajiMasuk,
  'lima-candle': limaCandle,
  'cetak-uang': cetakUang,
  'candle-pertama': candlePertama,
  'yakin-bukan-aman': yakinBukanAman,
  'seratus-juta-pertama': seratusJutaPertama,
  'buffett-tiga-surat': buffettTigaSurat,
  'saham-23-jam': saham23Jam,
  'jam-siklus': jamSiklus,
  'rugi-sama': rugiSama,
  'wick-trap': wickTrap,
  'btc-ath-kecewa': btcAthKecewa,
  'emas-bank-sentral': emasBankSentral,
  'burry-nvidia': burryNvidia,
  'lantai-hammer': lantaiHammer,
  'tiga-hammer': tigaHammer,
  'dompet-satoshi': dompetSatoshi,
  'mulai-konsisten': mulaiKonsisten,
  'satu-meja': satuMeja,
  'bentuk-volume': bentukVolume,
  'poc-bitcoin': pocBitcoin,
  'bear-trap-2026': bearTrap2026,
  'nggak-nyerah-loop': nggakNyerahLoop,
  'trader-1-persen': trader1Persen,
  'btc-ulang-2021': btcUlang2021,
  'semua-merah': semuaMerah,
  'kamus-smc': kamusSmc,
  'jpmorgan-bitcoin': jpmorganBitcoin,
  'bitcoin-shutdown': bitcoinShutdown,
  'blackrock-tokenisasi': blackrockTokenisasi,
  'liquidation-heatmap': liquidationHeatmap,
  'btc-mirip-2023': btcMirip2023,
  'pipeline-test': pipelineTest,
};
