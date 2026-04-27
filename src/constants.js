export const W = 560, H = 360;
export const CX = W / 2, CY = H / 2 - 10;
export const NODE_R  = 30;
export const BLOB_MS = 300; // blob flight duration in ms

export const COLORS = {
  red:    { hex: '#E24B4A', name: 'Красный'    },
  yellow: { hex: '#EF9F27', name: 'Жёлтый'     },
  blue:   { hex: '#378ADD', name: 'Синий'       },
  orange: { hex: '#D85A30', name: 'Оранжевый'  },
  green:  { hex: '#639922', name: 'Зелёный'    },
  purple: { hex: '#7F77DD', name: 'Фиолетовый' },
};

export const BASE  = ['red', 'yellow', 'blue'];
export const MIXED = ['orange', 'green', 'purple'];

export const MIX = {
  'red+yellow':    'orange', 'yellow+red':  'orange',
  'yellow+blue':   'green',  'blue+yellow': 'green',
  'red+blue':      'purple', 'blue+red':    'purple',
};

export const POSITIONS = [
  { x: CX,       y: CY - 130 },
  { x: CX + 130, y: CY - 55  },
  { x: CX + 115, y: CY + 85  },
  { x: CX,       y: CY + 140 },
  { x: CX - 115, y: CY + 85  },
  { x: CX - 130, y: CY - 55  },
];

export const EDGES = [
  [0,1],[1,2],[2,3],[3,4],[4,5],[5,0], // outer ring
  [0,3],[1,4],[2,5],                   // diagonals
];
