// Gobble & Run — every tuning number, stage definition and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. Distances are in metres: the turkey
// escapes for good at ESCAPE_METRES, crossing the Freedom Gate into the forest.

export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** World pixels scrolled per metre of escape distance. */
export const PIXELS_PER_METRE = 46;

/** The distance at which the turkey reaches the Freedom Gate and escapes. */
export const ESCAPE_METRES = 1500;

export const TURKEY = {
  x: 420, // the turkey's fixed screen x; the world scrolls past it
  width: 96,
  height: 84,
  duckHeight: 52,
  gravity: 2500,
  jumpVelocity: -1010,
  flapVelocity: -860, // the second, mid-air jump: a desperate wing flap
  runSpeedStart: 372, // px/s at the farm gate
  runSpeedPerStage: 44, // each stage runs faster than the last
};

/**
 * The farmer chases at the left of the screen. His gap (pixels behind the turkey)
 * drifts closed while the turkey runs, opens when the turkey eats corn, and slams
 * shut when the turkey stumbles. At CATCH_GAP he gets his hands on the turkey.
 */
export const FARMER = {
  startGap: 380,
  maxGap: 400,
  catchGap: 118,
  driftPerSecond: 12, // he is tireless: left alone, he gains
  cleanRunRelief: 3, // a turkey that keeps clearing obstacles slowly opens the gap
  cornRelief: 26, // corn in the beak is time bought
  stumblePenalty: 175, // tripping over an obstacle hands him a lungeful of ground
  knifeThrowInterval: 3.4, // seconds between carving-knife throws, jittered
  knifeSpeed: 800, // the knife flies fast at the turkey's head height: duck!
};

export const HEARTS = 3;

/** Obstacle footprints and behaviour, by kind (see world.js for the kind names). */
export const OBSTACLES = {
  fence: { width: 84, height: 62 },
  haybale: { width: 76, height: 66 },
  pumpkin: { width: 62, height: 48 },
  oven: { width: 118, height: 104 },
  crate: { width: 70, height: 58 },
};

export const CORN = { size: 34, points: 50, gapBonus: FARMER.cornRelief };
export const SCORE_PER_METRE = 10;

/**
 * The three stages of the escape, in order. Each brings its own sky, its own mix of
 * obstacles and a faster run; the kitchen throws knives and ovens at the turkey.
 */
export const STAGES = [
  {
    name: 'Sunny Acres Farm',
    until: 500,
    sky: ['#ffd98a', '#ffb45e', '#ff8f4d'],
    hill: '#e08a3c',
    farHill: '#f2a950',
    ground: '#b5722f',
    groundDark: '#9c5f24',
    knifeEvery: 0, // the farmer has not thought of throwing knives yet
    weights: { fence: 5, haybale: 3, pumpkin: 3, crate: 2, oven: 0 },
  },
  {
    name: 'The Barnyard',
    until: 1000,
    sky: ['#ffc46b', '#ff9440', '#f4732f'],
    hill: '#c96f2e',
    farHill: '#e08a3c',
    ground: '#a05e22',
    groundDark: '#8a4f1b',
    knifeEvery: 5.4,
    weights: { fence: 3, haybale: 4, pumpkin: 2, crate: 3, oven: 2 },
  },
  {
    name: 'The Kitchen Yard',
    until: ESCAPE_METRES,
    sky: ['#f7a54b', '#ef7d32', '#dd5f27'],
    hill: '#a85a24',
    farHill: '#c96f2e',
    ground: '#8a4c1c',
    groundDark: '#74401a',
    knifeEvery: 4.4,
    weights: { fence: 2, haybale: 2, pumpkin: 2, crate: 3, oven: 4 },
  },
];

/** Autumn palette shared by the sprites and the screens. */
export const PALETTE = {
  ink: '#3a2410',
  cream: '#fff3d6',
  paper: '#ffe9bd',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6e4520',
  turkeyLight: '#c98d4b',
  tail: ['#b3541e', '#d2691e', '#e8a33c', '#a83e12', '#8a5a2b'],
  head: '#e8ecf2',
  wattle: '#e23b2e',
  beak: '#f5a623',
  farmerSkin: '#e8b08a',
  farmerShirt: '#b3402f',
  farmerPants: '#33549e',
  farmerHat: '#e8c33c',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5a3a1e',
  ovenBody: '#3c4148',
  ovenGlow: '#ff7a26',
  corn: '#ffd83c',
  cornHusk: '#5f9e3a',
  heart: '#e23b2e',
  panel: 'rgba(46, 26, 8, 0.82)',
  banner: '#ffd83c',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-and-run.best';
