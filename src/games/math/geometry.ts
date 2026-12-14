import type { Figure, Puzzle } from '../../game/types'

/** A triangle with a label inside each corner. */
const triangle = (
  labels: [string, string, string],
  corners: [number, number][] = [
    [30, 140],
    [210, 140],
    [95, 25],
  ],
): Figure => {
  const [a, b, c] = corners
  const inward = ([x, y]: [number, number]) => {
    const cx = (a[0] + b[0] + c[0]) / 3
    const cy = (a[1] + b[1] + c[1]) / 3
    return [x + (cx - x) * 0.22, y + (cy - y) * 0.22 + 4] as [number, number]
  }
  return {
    size: [240, 160],
    polygons: [corners],
    labels: corners.map((p, i) => [...inward(p), labels[i]] as [number, number, string]).filter(([, , t]) => t),
  }
}

/** A right triangle with its right angle bottom left, and labels on its legs and hypotenuse. */
const rightTriangle = (vertical: string, horizontal: string, slant: string): Figure => ({
  size: [240, 160],
  polygons: [
    [
      [40, 140],
      [200, 140],
      [40, 30],
    ],
  ],
  rightAngles: [
    [
      [40, 140],
      [200, 140],
      [40, 30],
    ],
  ],
  labels: [
    [24, 90, vertical],
    [120, 156, horizontal],
    [132, 78, slant],
  ].filter(([, , t]) => t) as [number, number, string][],
})

const rectangle = (w: string, h: string): Figure => ({
  size: [240, 160],
  polygons: [
    [
      [40, 30],
      [200, 30],
      [200, 130],
      [40, 130],
    ],
  ],
  labels: [
    [120, 150, w],
    [216, 84, h],
  ],
})

const circle = (label: string, diameter = false): Figure => ({
  size: [240, 160],
  circles: [[120, 80, 62]],
  dots: diameter ? [] : [[120, 80]],
  lines: [diameter ? [58, 80, 182, 80] : [120, 80, 182, 80]],
  labels: [[diameter ? 150 : 151, 70, label]],
})

/**
 * Two parallel lines crossed by a third, with labels in two of the angles between them. Alternate:
 * the sharp angles under the top line and over the bottom one, on opposite sides. Co-interior: the
 * wide angle under the top line and the sharp one over the bottom, both on the right.
 */
const parallels = (first: string, second: string, coInterior = false): Figure => ({
  size: [240, 160],
  lines: [
    [20, 50, 220, 50],
    [20, 115, 220, 115],
    [70, 150, 170, 15],
  ],
  labels: coInterior
    ? [
        [166, 64, first],
        [114, 103, second],
      ]
    : [
        [116, 64, first],
        [114, 103, second],
      ],
})

export const geometryPuzzles: Puzzle[] = [
  {
    id: 'triangle-sum',
    prompt: 'Two angles of a triangle are 50° and 60°. What is the third angle x?',
    figure: triangle(['50°', '60°', 'x']),
    answers: ['70'],
    why: 'A triangle’s angles add up to 180°, so x = 180 − 50 − 60 = 70°.',
  },
  {
    id: 'isosceles-base',
    prompt: 'An isosceles triangle has a 40° angle at its top. What is each base angle x?',
    figure: triangle(
      ['x', 'x', '40°'],
      [
        [40, 140],
        [200, 140],
        [120, 20],
      ],
    ),
    answers: ['70'],
    why: 'The base angles are equal and share 180 − 40 = 140°, so each is 70°.',
  },
  {
    id: 'pythagoras-3-4',
    prompt: 'A right triangle has legs 3 and 4. How long is the hypotenuse?',
    figure: rightTriangle('3', '4', '?'),
    answers: ['5'],
    why: '3² + 4² = 9 + 16 = 25, and √25 = 5.',
  },
  {
    id: 'pythagoras-5-13',
    prompt: 'A right triangle has a hypotenuse of 13 and one leg of 5. How long is the other leg?',
    figure: rightTriangle('5', '?', '13'),
    answers: ['12'],
    why: '13² − 5² = 169 − 25 = 144, and √144 = 12.',
  },
  {
    id: 'pythagoras-8-15',
    prompt: 'A right triangle has legs 8 and 15. How long is the hypotenuse?',
    figure: rightTriangle('8', '15', '?'),
    answers: ['17'],
    why: '8² + 15² = 64 + 225 = 289, and √289 = 17.',
  },
  {
    id: 'rectangle-area',
    prompt: 'A rectangle is 8 long and 5 wide. What is its area?',
    figure: rectangle('8', '5'),
    answers: ['40'],
    why: 'Area is length × width: 8 × 5 = 40.',
  },
  {
    id: 'rectangle-perimeter',
    prompt: 'A rectangle is 8 long and 5 wide. What is its perimeter?',
    figure: rectangle('8', '5'),
    answers: ['26'],
    why: 'Perimeter is twice length plus width: 2 × (8 + 5) = 26.',
  },
  {
    id: 'circle-circumference',
    prompt: 'A circle has radius 7. Its circumference is kπ. What is k?',
    figure: circle('7'),
    answers: ['14'],
    why: 'Circumference is 2πr = 2 × 7 × π = 14π.',
  },
  {
    id: 'circle-area',
    prompt: 'A circle has diameter 10. Its area is kπ. What is k?',
    figure: circle('10', true),
    answers: ['25'],
    why: 'The radius is 5, and area is πr² = 25π.',
  },
  {
    id: 'hexagon-sum',
    prompt: 'What do the interior angles of a hexagon add up to, in degrees?',
    answers: ['720'],
    why: 'A polygon with n sides has angles adding to (n − 2) × 180°: 4 × 180 = 720°.',
  },
  {
    id: 'pentagon-angle',
    prompt: 'What is each interior angle of a regular pentagon, in degrees?',
    answers: ['108'],
    why: 'The angles add to 3 × 180 = 540°, shared by 5: 540 ÷ 5 = 108°.',
  },
  {
    id: 'octagon-exterior',
    prompt: 'What is each exterior angle of a regular octagon, in degrees?',
    answers: ['45'],
    why: 'Exterior angles of any polygon add to 360°, so each is 360 ÷ 8 = 45°.',
  },
  {
    id: 'straight-line',
    prompt: 'Two angles sit side by side on a straight line. One is 115°. What is the other?',
    figure: {
      size: [240, 160],
      lines: [
        [20, 110, 220, 110],
        [120, 110, 170, 25],
      ],
      labels: [
        [92, 96, '115°'],
        [160, 100, 'x'],
      ],
    },
    answers: ['65'],
    why: 'Angles on a straight line add to 180°: 180 − 115 = 65°.',
  },
  {
    id: 'vertical-angles',
    prompt: 'Two straight lines cross. One of the angles is 72°. What is the angle x opposite it?',
    figure: {
      size: [240, 160],
      lines: [
        [30, 40, 210, 120],
        [30, 120, 210, 40],
      ],
      labels: [
        [120, 62, '72°'],
        [120, 108, 'x'],
      ],
    },
    answers: ['72'],
    why: 'Vertically opposite angles are equal.',
  },
  {
    id: 'triangle-area',
    prompt: 'A triangle has a base of 10 and a height of 6. What is its area?',
    figure: {
      size: [240, 160],
      polygons: [
        [
          [30, 140],
          [210, 140],
          [90, 30],
        ],
      ],
      lines: [[90, 30, 90, 140]],
      rightAngles: [
        [
          [90, 140],
          [210, 140],
          [90, 30],
        ],
      ],
      labels: [
        [120, 156, '10'],
        [100, 92, '6'],
      ],
    },
    answers: ['30'],
    why: 'Area is half base × height: ½ × 10 × 6 = 30.',
  },
  {
    id: 'trapezoid-area',
    prompt: 'A trapezoid has parallel sides 6 and 10, and a height of 4. What is its area?',
    figure: {
      size: [240, 160],
      polygons: [
        [
          [70, 40],
          [170, 40],
          [210, 130],
          [30, 130],
        ],
      ],
      labels: [
        [120, 32, '6'],
        [120, 148, '10'],
        [120, 90, 'height 4'],
      ],
    },
    answers: ['32'],
    why: 'Average the parallel sides and multiply by the height: (6 + 10) ÷ 2 × 4 = 32.',
  },
  {
    id: 'alternate-angles',
    prompt: 'Two parallel lines are crossed by a third. One angle is 58°. What is the alternate angle x?',
    figure: parallels('58°', 'x'),
    answers: ['58'],
    why: 'Alternate angles between parallel lines are equal.',
  },
  {
    id: 'co-interior',
    prompt:
      'Two parallel lines are crossed by a third. One angle between them is 110°. What is the other angle x on the same side?',
    figure: parallels('110°', 'x', true),
    answers: ['70'],
    why: 'Co-interior angles between parallel lines add to 180°: 180 − 110 = 70°.',
  },
  {
    id: 'square-diagonal',
    prompt: 'A square has sides of 5. Its diagonal is k√2. What is k?',
    answers: ['5'],
    why: 'The diagonal of a square with side s is s√2, by Pythagoras: √(5² + 5²) = √50 = 5√2.',
  },
  {
    id: 'cube-volume',
    prompt: 'A cube has edges of 4. What is its volume?',
    answers: ['64'],
    why: 'Volume is edge cubed: 4³ = 64.',
  },
  {
    id: 'cylinder-volume',
    prompt: 'A cylinder has radius 3 and height 10. Its volume is kπ. What is k?',
    answers: ['90'],
    why: 'Volume is πr²h = π × 9 × 10 = 90π.',
  },
  {
    id: 'exterior-angle',
    prompt: 'A triangle has angles of 45° and 75°. What is the exterior angle at its third corner?',
    answers: ['120'],
    why: 'An exterior angle equals the two opposite interior angles added: 45 + 75 = 120°.',
  },
  {
    id: 'thales',
    prompt:
      'A triangle is drawn in a circle with one side along a diameter. What is the angle x opposite the diameter?',
    figure: {
      size: [240, 160],
      circles: [[120, 80, 62]],
      polygons: [
        [
          [58, 80],
          [182, 80],
          [150, 26],
        ],
      ],
      labels: [[148, 42, 'x']],
    },
    answers: ['90'],
    why: 'An angle in a semicircle is always a right angle (Thales’ theorem).',
  },
  {
    id: 'inscribed-angle',
    prompt: 'A central angle is 100°. What is the inscribed angle standing on the same arc?',
    answers: ['50'],
    why: 'An inscribed angle is half the central angle on the same arc: 100 ÷ 2 = 50°.',
  },
  {
    id: 'similar-triangles',
    prompt:
      'A triangle has sides 3 and 4. A similar triangle has 9 where the first has 3. What does it have where the first has 4?',
    answers: ['12'],
    why: 'The scale factor is 9 ÷ 3 = 3, so 4 becomes 12.',
  },
  {
    id: 'quadrilateral',
    prompt: 'Three angles of a quadrilateral are 90°, 80° and 100°. What is the fourth?',
    answers: ['90'],
    why: 'A quadrilateral’s angles add to 360°: 360 − 90 − 80 − 100 = 90°.',
  },
  {
    id: 'distance',
    prompt: 'How far apart are the points (1, 2) and (4, 6)?',
    answers: ['5'],
    why: 'They are 3 across and 4 up, and √(3² + 4²) = 5.',
  },
  {
    id: 'rhombus-area',
    prompt: 'A rhombus has diagonals 6 and 8. What is its area?',
    figure: {
      size: [240, 160],
      polygons: [
        [
          [120, 20],
          [200, 80],
          [120, 140],
          [40, 80],
        ],
      ],
      lines: [
        [120, 20, 120, 140],
        [40, 80, 200, 80],
      ],
      labels: [
        [130, 54, '6'],
        [160, 72, '8'],
      ],
    },
    answers: ['24'],
    why: 'A rhombus’s area is half its diagonals multiplied: ½ × 6 × 8 = 24.',
  },
  {
    id: 'thirty-sixty',
    prompt: 'A 30-60-90 triangle has a shortest side of 4. How long is its hypotenuse?',
    answers: ['8'],
    why: 'In a 30-60-90 triangle the hypotenuse is twice the side opposite 30°.',
  },
  {
    id: 'hexagon-diagonals',
    prompt: 'How many diagonals does a hexagon have?',
    answers: ['9'],
    why: 'A polygon with n sides has n(n − 3) ÷ 2 diagonals: 6 × 3 ÷ 2 = 9.',
  },
  {
    id: 'sector-area',
    prompt: 'A quarter circle has radius 6. Its area is kπ. What is k?',
    answers: ['9'],
    why: 'A whole circle is π × 6² = 36π, and a quarter of that is 9π.',
  },
  {
    id: 'sphere-volume',
    prompt: 'A sphere has radius 3. Its volume is kπ. What is k?',
    answers: ['36'],
    why: 'Volume is ⁴⁄₃πr³ = ⁴⁄₃ × 27 × π = 36π.',
  },
]
