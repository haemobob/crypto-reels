/** Cover: the hook's real chart at the stop hit (SHORT, stop line, "kena!"), with the viewer's choice as the title. */
import {Film} from './Film';
import {T} from './timeline';

export const Cover = () => <Film frame={T.stop0 + 13} cover />;
