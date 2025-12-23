export type Lesson = {
  id: string;
  title: string;
  description: string;
  simulationComponent?: 'ArrayBuilder' | 'FractionSlicer' | 'BeakerFiller';
};

export type Chapter = {
  id: string;
  title: string;
  lessons: Lesson[];
};

export const syllabus: Chapter[] = [
  {
    id: '1',
    title: 'Addition and Subtraction Within 1,000',
    lessons: [
      { id: '1', title: 'Number Patterns', description: 'Identify and explain patterns in arithmetic.' },
      { id: '2', title: 'Round to the Nearest Ten or Hundred', description: 'Learn to round numbers to the nearest ten or hundred.' },
      { id: '3', title: 'Basic Addition', description: 'Master the fundamentals of adding numbers.' },
      { id: '4', title: 'Basic Subtraction', description: 'Master the fundamentals of subtracting numbers.' },
    ],
  },
  {
    id: '2',
    title: 'Represent and Interpret Data',
    lessons: [
        { id: '1', title: 'Bar Graphs', description: 'Learn to read and create bar graphs.' },
        { id: '2', title: 'Picture Graphs', description: 'Represent data using pictures.' },
    ],
  },
  {
    id: '3',
    title: 'Understand Multiplication',
    lessons: [
      { id: '1', title: 'Count Equal Groups', description: 'Understand multiplication as repeated addition.' },
      { id: '2', title: 'Array Builder', description: 'Use the Array Builder to visualize multiplication.', simulationComponent: 'ArrayBuilder' },
    ],
  },
  {
    id: '4',
    title: 'Multiplication Facts and Strategies',
    lessons: [
      { id: '1', title: 'Multiply by 2 and 5', description: 'Learn strategies for multiplying by 2 and 5.' },
      { id: '2', title: 'Multiply by 10', description: 'Learn strategies for multiplying by 10.' },
    ],
  },
  {
    id: '5',
    title: 'Use Multiplication Facts',
    lessons: [
        { id: '1', title: 'Patterns on the Multiplication Table', description: 'Discover patterns in multiplication.' },
        { id: '2', title: 'Order of Operations', description: 'Learn about PEMDAS.' }
    ],
  },
  {
    id: '6',
    title: 'Understand Division',
    lessons: [
      { id: '1', title: 'Relate Multiplication and Division', description: 'Understand how multiplication and division are related.' },
      { id: '2', title: 'Division as Sharing', description: 'Learn the basics of dividing numbers by sharing.' }
    ],
  },
  {
    id: '7',
    title: 'Division Facts and Strategies',
    lessons: [
      { id: '1', title: 'Divide by 2 and 5', description: 'Practice dividing by 2 and 5.' },
      { id: '2', title: 'Divide by 10', description: 'Practice dividing by 10.' }
    ],
  },
  {
    id: '8',
    title: 'Understand Fractions',
    lessons: [
      { id: '1', title: 'Intro to Fractions', description: 'What is a fraction?' },
      { id: '2', title: 'Fractions on a Number Line', description: 'Visualize fractions on a number line.' },
    ],
  },
  {
    id: '9',
    title: 'Compare Fractions',
    lessons: [
      { id: '1', title: 'Compare Fractions with the Same Denominator', description: 'Learn to compare fractions that have the same bottom number.' },
      { id: '2', title: 'Compare Fractions with the Same Numerator', description: 'Learn to compare fractions that have the same top number.' },
    ],
  },
  {
    id: '10',
    title: 'Time, Length, Liquid Volume, and Mass',
    lessons: [
      { id: '1', title: 'Telling Time', description: 'Learn to read analog and digital clocks.' },
      { id: '2', title: 'Units of Length', description: 'Understand inches, feet, and yards.' },
    ],
  },
  {
    id: '11',
    title: 'Perimeter and Area',
    lessons: [
      { id: '1', title: 'Measuring Perimeter', description: 'Find the perimeter of shapes.' },
      { id: '2', title: 'Measuring Area', description: 'Find the area of shapes by counting unit squares.' },
    ],
  },
  {
    id: '12',
    title: 'Two-Dimensional Shapes',
    lessons: [
      { id: '1', title: 'Identify 2D Shapes', description: 'Identify common two-dimensional shapes.' },
      { id: '2', title: 'Angles in Shapes', description: 'Learn about angles in different shapes.' },
    ],
  },
];
