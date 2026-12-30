import type { GridDef } from './Grid.ts';

/** V van, N notice board, E vending machine, P pump, H hatch, K wrecked truck, W Sal, C cabinet, S start. */
export const YARD: GridDef = {
  rows: [
    '################',
    '#.VV......N....#',
    '#.vv..........E#',
    '#......PP......#',
    '#......pp...H..#',
    '#..............#',
    '#.KK......W....#',
    '#......S.......#',
    '#C.............#',
    '################',
  ],
  solid: 'VvNEPpKWC',
};

/**
 * Z BOLTZ, h second fight, m memo page, R raft, Y valve, L locker, k supply box, f first fight, G gate, p and q plates,
 * B block, X reset board, S start.
 */
export const DRAIN: GridDef = {
  rows: [
    '#############',
    '####.....####',
    '####..Z..####',
    '####.....####',
    '####.....####',
    '########D####',
    '########.####',
    '########h####',
    '########.####',
    '########.####',
    '#m~~~R~~~~~##',
    '#..^.....x.Y#',
    '#k..........#',
    '######.######',
    '#L....F######',
    '######f######',
    '######G######',
    '#...........#',
    '#..p.....q..#',
    '#...........#',
    '#...........#',
    '#.....B.....#',
    '#........X..#',
    '######S######',
    '#############',
  ],
  deep: 'mR',
  solid: 'ZLkYXx',
  blocks: [{ id: 'B' }, { id: 'R', raft: true }],
  gates: 'G',
};
