export const palette = {
  S: "#5b3a24",
  s: "#8a5a36",
  G: "#3f9a3a",
  g: "#2a6a2a",
  L: "#7ccf5a",
  R: "#d83a2e",
  r: "#9c2420",
  h: "#f08a7a",
  Y: "#f2d03a",
  y: "#f8eb8a",
  O: "#f08a24",
  o: "#b8601a",
  P: "#8a4aa8",
  p: "#c08ad8",
  B: "#8a6a3a",
  b: "#c9a56a",
  W: "#f2f2e8",
};

const SIZE = 16;
const PLANT_ROWS = 13;

const ground = [
  "....ssssssss....",
  "..ssSSSSSSSSss..",
  ".SSSSSSSSSSSSSS.",
];

export const sprites = {
  tomato: [
    [
      "....LL....LL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      ".......LL.......",
      "......LGGL......",
      "....LLLGGLLL....",
      "...LLLGGGGLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......Y..Y......",
      ".....YYLLYY.....",
      "....LLLGGLLL....",
      "...LLLGGGGLLL...",
      "..LLLGGGGGGLLL..",
      "...LLLGGGGLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      ".......LL.......",
      ".....LLGGLL.....",
      "....LLGGGGLL....",
      "..LLLGGGGGGLLL..",
      "..LRRRGGGGRRRL..",
      "...RhRGGGGRhR...",
      "...rRr.GG.rRr...",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
  ],

  basil: [
    [
      "....LLL..LLL....",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......LLLL......",
      "....LLLLLLLL....",
      "...LLLGLLGLLL...",
      "...LLLLGGLLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......LLLL......",
      "....LLLLLLLL....",
      "..LLLLGLLGLLLL..",
      "..LLLLLLLLLLLL..",
      "..LLGLLLLLLGLL..",
      "...LLLLGGLLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      ".......WW.......",
      "......LWWL......",
      "....LLLLLLLL....",
      "..LLLLGLLGLLLL..",
      "..LLLLLLLLLLLL..",
      "..LLGLLLLLLGLL..",
      "..LLLLLLLLLLLL..",
      "...LLLLGGLLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......GG.......",
    ],
  ],

  potato: [
    [
      "......g..g......",
      ".....gGgGGg.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......g..g......",
      "....gGGgGGGg....",
      "...gGGGGGGGGg...",
      "....gGGGGGGg....",
      ".....gGGGGg.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      ".....W....W.....",
      "....WPW..WPW....",
      "...gGGGgGGGGg...",
      "..gGGGGGGGGGGg..",
      "..gGGGGGGGGGGg..",
      "...gGGGGGGGGg...",
      "....gGGGGGGg....",
      ".....gGGGGg.....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......b..b......",
      ".....bYbbYb.....",
      "....bbYbbYbb....",
      ".....bbbbbb.....",
      ".......bb.......",
      "....bbbbbbbb....",
      "....bBbbbbBb....",
    ],
  ],

  carrot: [
    [
      "......L..L......",
      ".......LL.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "......L..L......",
      ".....L.LL.L.....",
      "....L.LGGL.L....",
      ".....LLGGLL.....",
      "......LGGL......",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "...L...LL...L...",
      "....L.LLLL.L....",
      ".....LLGGLL.....",
      "....LLGGGGLL....",
      ".....LLGGLL.....",
      "......LGGL......",
      ".......GG.......",
      ".......GG.......",
      ".......OO.......",
      "......OOOO......",
    ],
    [
      "...L...LL...L...",
      "....L.LLLL.L....",
      ".....LLGGLL.....",
      "....LLGGGGLL....",
      "...LLLGGGGLLL...",
      "....LLLGGLLL....",
      ".....LLGGLL.....",
      ".......GG.......",
      ".......OO.......",
      "......OOOO......",
      ".....OOoOOO.....",
    ],
  ],

  onion: [
    [
      ".......G........",
      ".......G........",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      ".....G..G..G....",
      ".....G..G..G....",
      ".....G..G..G....",
      ".....GG.G.GG....",
      "......GGGGG.....",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "....G..G..G.....",
      "....G..G..G.....",
      "....G..G..G.....",
      "....G.GGG.G.....",
      "....GGGGGGG.....",
      ".....GGGGG......",
      "......GGG.......",
      ".......GG.......",
      "......bYYb......",
      ".....bYYYYb.....",
    ],
    [
      "....y..y..y.....",
      "....G..G..G.....",
      "....G..G..G.....",
      "....G.GGG.G.....",
      "....GGGGGGG.....",
      ".....GGGGG......",
      "......GGG.......",
      ".....bYYYYb.....",
      "....bYYYYYYb....",
      "....bYYYYYYb....",
    ],
  ],

  bean: [
    [
      ".....LL..LL.....",
      "....LLLGGLLL....",
      ".......GG.......",
      ".......GG.......",
    ],
    [
      "...........B....",
      "...........B....",
      "........LGGB....",
      ".......LLGGB....",
      "......LLLGGB....",
      ".....LLLGGLB....",
      "......LLGGLB....",
      ".......GGL.B....",
      ".......GG..B....",
      ".......GG..B....",
      ".......GG..B....",
    ],
    [
      "...........B....",
      "...........B....",
      ".........WGB....",
      "........LLGB....",
      ".......LLGGB....",
      ".....W.LLGGB....",
      "....LLLLLGGB....",
      ".....LLLLGGB....",
      "......LLLGLB....",
      ".......GGL.B....",
      ".......GG..B....",
      ".......GG..B....",
      ".......GG..B....",
    ],
    [
      "...........B....",
      "...........B....",
      ".........LGB....",
      "........LLGB....",
      ".......LLGGB....",
      "....LLLLLGGB....",
      "....g.LLLGGB....",
      "....g..LGGLB....",
      "....g..GGLgB....",
      "....g..GG.gB....",
      ".......GG.gB....",
      ".......GG..B....",
      ".......GG..B....",
    ],
  ],

  lettuce: [
    [
      ".....L.LL.L.....",
      ".....LLLLLL.....",
      "......LGGL......",
    ],
    [
      ".....L.LL.L.....",
      "....LLLLLLLL....",
      "...LLLLGGLLLL...",
      "...LLLLLLLLLL...",
      "....LLLGGLLL....",
    ],
    [
      "......LLLL......",
      "....LLLLLLLL....",
      "...LLLyLLyLLL...",
      "..LLLLLLLLLLLL..",
      "..LLLLyLLyLLLL..",
      "..LLLLLLLLLLLL..",
      "...LLLLGGLLLL...",
      "....LLLGGLLL....",
    ],
    [
      ".....LL..LL.....",
      "...LLLLLLLLLL...",
      "..LLLyLLLLyLLL..",
      ".LLLLLLLLLLLLLL.",
      ".LLyLLLLLLLLyLL.",
      ".LLLLLLyyLLLLLL.",
      ".LLLLLLLLLLLLLL.",
      "..LLLLLLLLLLLL..",
      "...LLLLLLLLLL...",
      "....LLLGGLLL....",
    ],
  ],

  seed: [[".......bb......."]],
};

function fullGrid(rows) {
  const empty = ".".repeat(SIZE);
  const padding = Array(PLANT_ROWS - rows.length).fill(empty);
  return [...padding, ...rows, ...ground];
}

export function spriteRects(plantId, stageIndex) {
  const stages = stageIndex < 0 ? sprites.seed : sprites[plantId];
  if (!stages) return [];

  const map = stages[Math.min(Math.max(stageIndex, 0), stages.length - 1)];
  const rects = [];

  fullGrid(map).forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const letter = row[x];
      let end = x;
      while (end < row.length && row[end] === letter) end++;

      if (letter !== ".") {
        rects.push({ x, y, width: end - x, colour: palette[letter] });
      }
      x = end;
    }
  });

  return rects;
}
