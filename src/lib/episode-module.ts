import type {FC} from 'react';
import type {Captions, EpisodeConfig} from './types';

export type EpisodeModule = {
  config: EpisodeConfig;
  captions: Captions;
  Scene: FC;
  /** Frame ranges where the micro caption is hidden (thesis interruptions). */
  captionMute?: Array<[number, number]>;
  /** Micro captions are solid white with a dark navy outline by default; `false` switches back to the old difference blend. */
  captionHalo?: boolean;
  /** Frame ranges where the corner logo is hidden (light grounds). */
  logoHide?: Array<[number, number]>;
  /** Put the corner logo on a navy plate (bright or blue grounds). */
  logoPlate?: boolean;
  /** Optional Reel cover (1080×1920 still): registered as `cover-<id>`, rendered with `npm run cover -- <id>`. */
  Cover?: FC;
  /** Optional audio that plays across the whole Reel, outro included (e.g. a track that resolves under the logo).
   *  Audio inside `Scene` stops when the outro starts. */
  Soundtrack?: FC;
};
