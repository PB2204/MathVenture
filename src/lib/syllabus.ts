
export type Lesson = {
  id: string;
  title: string;
  description: string;
  simulationComponent?: 'AreaOptimizer' | 'AreaArchitect' | 'ArrayBuilder' | 'FractionSlicer' | 'UnitFractionUnit' | 'LiquidLab' | 'RoundingRadar' | 'GreatEstimate' | 'BreakApartBuilder' | 'MentalMathMatrix' | 'PlaceValueVault' | 'BarGraphBattler' | 'PixelPictureGraph' | 'LinePlotLaser' | 'DataDetective' | 'SurveySatellite' | 'EqualGroupExplorer' | 'NumberLineJumper' | 'TheRepeater' | 'CommutativeFlip' | 'DistributiveLaser' | 'PatternPulse' | 'FactFire' | 'AssociativeLink' | 'MultiplyOrBust' | 'MultiplesOf10Thruster' | 'UnknownVariable' | 'GridMaster' | 'WordProblemWar' | 'InverseInvaders' | 'BarModelBalancer' | 'ZeroLaw' | 'DivisionWordProblem' | 'TwoStepTakedown' | 'OrderOfOpsOps' | 'FactFamilyTree' | 'DivisionDash' | 'FractionSlicer' | 'UnitFractionUnit' | 'NumberLineNavigator' | 'WholesAndParts' | 'FractionFusionLab' | 'GreatComparison' | 'EquivalentEngine' | 'NumeratorKnight' | 'DenominatorDuel' | 'FractionSorter' | 'TimeTeller' | 'IntervalInbox' | 'GramGramScale' | 'RulerRun' | 'PerimeterPatrol' | 'PolygonPolisher' | 'AngleAim' | 'QuadrilateralQuest' | 'TriangleTracker' | 'ShapeShader';
};

export type Chapter = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export const syllabus: Chapter[] = [
  {
    id: '1',
    title: 'Addition & Subtraction within 1,000',
    lessons: [
      { id: '1', title: 'Rounding Radar', description: 'Incoming meteors have 3-digit numbers; "blast" them by rounding to the nearest 10 or 100.', simulationComponent: 'RoundingRadar' },
      { id: '2', title: 'The Great Estimate', description: 'Quickly choose the best estimate for a sum before the timer runs out.', simulationComponent: 'GreatEstimate' },
      { id: '3', title: 'Break-Apart Builder', description: 'Physically drag digits into hundreds, tens, and ones to build a "Power Bridge".', simulationComponent: 'BreakApartBuilder' },
      { id: '4', title: 'Mental Math Matrix', description: 'Solve addition/subtraction problems using only mental math strategies to unlock doors.', simulationComponent: 'MentalMathMatrix' },
      { id: '5', title: 'Place Value Vault', description: 'Use a digital keypad to enter values and "unlock" 3-digit subtraction locks.', simulationComponent: 'PlaceValueVault' },
    ],
  },
  {
    id: '2',
    title: 'Represent and Interpret Data',
    lessons: [
        { id: '1', title: 'Pixel Picture Graph', description: 'Drag-and-drop icons to build a picture graph that matches a data set.', simulationComponent: 'PixelPictureGraph' },
        { id: '2', title: 'Bar Graph Battler', description: 'Adjust the heights of neon bars to represent the number of "Alien Sightings".', simulationComponent: 'BarGraphBattler' },
        { id: '3', title: 'Line Plot Laser', description: 'Click along a number line to mark "X" spots based on measurement data.', simulationComponent: 'LinePlotLaser' },
        { id: '4', title: 'Data Detective', description: 'Analyze a tally chart to answer "How many more?" questions and solve a mystery.', simulationComponent: 'DataDetective' },
        { id: '5', title: 'Survey Satellite', description: 'Collect and organize your own data by counting "Space Creatures" and displaying the data in different graph types.', simulationComponent: 'SurveySatellite' },
    ],
  },
  {
    id: '3',
    title: 'Understand Multiplication',
    lessons: [
      { id: '1', title: 'Equal Group Explorer', description: 'Distribute "Energy Orbs" into containers to create equal groups.', simulationComponent: 'EqualGroupExplorer' },
      { id: '2', title: 'Number Line Jumper', description: 'Command a robot to "skip-count" across a digital number line to see the product.', simulationComponent: 'NumberLineJumper' },
      { id: '3', title: 'Array Architect', description: 'Click-and-drag to light up a grid (e.g., 3 rows of 5) to see the product.', simulationComponent: 'ArrayBuilder' },
      { id: '4', title: 'The Repeater', description: 'Convert a long addition string (e.g., 2+2+2+2) into a multiplication equation.', simulationComponent: 'TheRepeater' },
      { id: '5', title: 'Commutative Flip-Core', description: 'Watch a 2x5 array rotate 90 degrees to prove it’s the same as 5x2.', simulationComponent: 'CommutativeFlip' },
    ],
  },
  {
    id: '4',
    title: 'Multiplication Facts & Strategies',
    lessons: [
      { id: '1', title: 'The Distributive Laser', description: 'Slice a large multiplication problem into smaller, easier-to-solve parts.', simulationComponent: 'DistributiveLaser' },
      { id: '2', title: 'The Pattern Cipher', description: 'Tune a signal to find the rule in a number sequence and fix the data stream.', simulationComponent: 'PatternPulse' },
      { id: '3', title: 'Fact Fire', description: 'Rapid-fire game where you hit targets representing facts for "elite" numbers.', simulationComponent: 'FactFire' },
      { id: '4', title: 'The Associative Link', description: 'Group three numbers in different ways to see which "Link" is easiest to solve.', simulationComponent: 'AssociativeLink' },
      { id: '5', title: 'Multiply or Bust', description: 'A high-stakes card game comparing two multiplication expressions.', simulationComponent: 'MultiplyOrBust' },
    ],
  },
  {
    id: '5',
    title: 'Use Multiplication Facts',
    lessons: [
        { id: '1', title: 'Multiples of 10 Thruster', description: 'Multiply single digits by multiples of 10 to power up a spaceship.', simulationComponent: 'MultiplesOf10Thruster' },
        { id: '2', title: 'The Unknown Variable', description: 'Find the "Missing Code" (n) in equations like n x 5 = 30.', simulationComponent: 'UnknownVariable' },
        { id: '3', title: 'Pattern Describer', description: 'Type the rule for a sequence of numbers to stop a system glitch.', simulationComponent: 'PatternPulse' },
        { id: '4', title: 'Grid Master', description: 'Fill in missing chunks of a multiplication table.', simulationComponent: 'GridMaster' },
        { id: '5', title: 'Word Problem War', description: 'Read a story and build the correct multiplication model to win.', simulationComponent: 'WordProblemWar' },
    ],
  },
  {
    id: '6',
    title: 'Understand Division',
    lessons: [
      { id: '1', title: 'Equal Group Explorer', description: 'Distribute "Supplies" equally among different "Squads".', simulationComponent: 'EqualGroupExplorer' },
      { id: '2', title: 'Subtraction Slider', description: 'Subtract the same number repeatedly until you reach zero to find the quotient.', simulationComponent: 'TheRepeater' },
      { id: '3', title: 'Inverse Invaders', description: 'Match multiplication "Facts" to their "Division" counterparts.', simulationComponent: 'InverseInvaders' },
      { id: '4', title: 'Bar Model Balancer', description: 'Fill in a bar model to show total, groups, and items per group.', simulationComponent: 'BarModelBalancer' },
      { id: '5', title: 'The Zero Law', description: 'A puzzle game teaching why you can\'t divide by zero.', simulationComponent: 'ZeroLaw' },
    ],
  },
  {
    id: '7',
    title: 'Division Facts & Strategies',
    lessons: [
      { id: '1', title: 'The Divider', description: 'Navigate a maze by choosing paths with the correct division answers.', simulationComponent: 'FactFire' },
      { id: '2', title: 'Two-Step Takedown', description: 'Solve a story problem that requires both addition and division.', simulationComponent: 'TwoStepTakedown' },
      { id: '3', title: 'Order of Ops Ops', description: 'A "Defuse the Bomb" game where you must follow PEMDAS/Order of Operations.', simulationComponent: 'OrderOfOpsOps' },
      { id: '4', title: 'Fact Family Tree', description: 'Connect three numbers (e.g., 3, 4, 12) to all 4 related math facts.', simulationComponent: 'FactFamilyTree' },
      { id: '5', title: 'Division Dash', description: 'A racing game where speed depends on correctly dividing by 3, 4, and 6.', simulationComponent: 'DivisionDash' },
    ],
  },
  {
    id: '8',
    title: 'Understand Fractions',
    lessons: [
      { id: '1', title: 'Fraction Slicer', description: 'Use a "Light Saber" to cut shapes into perfectly equal parts.', simulationComponent: 'FractionSlicer' },
      { id: '2', title: 'Unit Fraction Unit', description: 'Capture "Energy Orbs" that represent 1/2, 1/3, or 1/4.', simulationComponent: 'UnitFractionUnit' },
      { id: '3', title: 'Number Line Navigator', description: 'Place a flag at the exact spot for a fraction like 3/4 on a number line.', simulationComponent: 'NumberLineNavigator' },
      { id: '4', title: 'Data Detective: Wholes & Parts', description: 'Identify the "Energy Signature" of different models (Area vs. Set models).', simulationComponent: 'WholesAndParts'},
      { id: '5', title: 'Fraction Fusion Lab', description: 'Combine fraction "Energy Vials" to form one whole unit.', simulationComponent: 'FractionFusionLab' },
    ],
  },
  {
    id: '9',
    title: 'Compare Fractions',
    lessons: [
      { id: '1', title: 'The Great Comparison', description: 'Use symbols (<, >, =) to compare two neon fraction bars.', simulationComponent: 'GreatComparison' },
      { id: '2', title: 'Equivalent Engine', description: 'Synchronize two different systems to produce the same energy output.', simulationComponent: 'EquivalentEngine' },
      { id: '3', title: 'Numerator Knight', description: 'Battle fractions that have the same denominator but different numerators.', simulationComponent: 'NumeratorKnight' },
      { id: '4', title: 'Denominator Duel', description: 'Compare fractions with the same numerator to see which part is actually larger.', simulationComponent: 'DenominatorDuel' },
      { id: '5', title: 'Fraction Sorter', description: 'Drag five different fractions into the correct order from smallest to largest.', simulationComponent: 'FractionSorter' },
    ],
  },
  {
    id: '10',
    title: 'Time, Length, Liquid Volume, & Mass',
    lessons: [
      { id: '1', title: 'The Minute Hand', description: 'Move a clock\'s hands to match a digital "Mission Start Time".', simulationComponent: 'TimeTeller' },
      { id: '2', title: 'Interval Inbox', description: 'Calculate how much time passed between two events.', simulationComponent: 'IntervalInbox' },
      { id: '3', title: 'Liquid Lab', description: 'Fill beakers to the exact liter mark to create a "Cure".', simulationComponent: 'LiquidLab' },
      { id: '4', title: 'Gram Gram Scale', description: 'Balance a scale by choosing the correct mass in grams or kilograms.', simulationComponent: 'GramGramScale' },
      { id: '5', title: 'Ruler Run', description: 'Measure a "Cyber-Bug" to the nearest fourth-inch.', simulationComponent: 'RulerRun' },
    ],
  },
  {
    id: '11',
    title: 'Perimeter and Area',
    lessons: [
      { id: '1', title: 'Perimeter Patrol', description: 'Deploying a "Security Fence" around a sector by calculating the total distance around the edge.', simulationComponent: 'PerimeterPatrol'},
      { id: '2', title: 'Area Architect', description: 'Tile a floor with square units to find the total space covered.', simulationComponent: 'AreaArchitect' },
      { id: '3', title: 'L-Shape Lab', description: 'Break complex shapes into two rectangles to find the total area.', simulationComponent: 'DistributiveLaser' },
      { id: '4', title: 'Same Perimeter, Different Area', description: 'An "Optimization Mission" to build the most efficient enclosure.', simulationComponent: 'AreaOptimizer' },
      { id: '5', title: 'The Unknown Side', description: 'If you know the Area is 20 and the length is 5, "Hack" the system to find the width.', simulationComponent: 'UnknownVariable' },
    ],
  },
  {
    id: '12',
    title: 'Two-Dimensional Shapes',
    lessons: [
      { id: '1', title: 'Polygon Polisher', description: 'Sort shapes into "Polygons" and "Not Polygons".', simulationComponent: 'PolygonPolisher' },
      { id: '2', title: 'Angle Aim', description: 'Calibrate a "Laser Sight" by identifying the intensity of its angles.', simulationComponent: 'AngleAim' },
      { id: '3', title: 'Quadrilateral Quest', description: 'Identify a shape as a Square, Rhombus, or Trapezoid based on its "Traits".', simulationComponent: 'QuadrilateralQuest' },
      { id: '4', title: 'Triangle Tracker', description: 'Categorize triangles by their sides and angles.', simulationComponent: 'TriangleTracker' },
      { id: '5', title: 'Shape Shader', description: 'Divide a shape into equal parts and color them to represent a fraction.', simulationComponent: 'ShapeShader' },
    ],
  },
];
