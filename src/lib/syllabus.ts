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
    title: 'Chapter 1: Number Concepts',
    lessons: [
      { id: '1', title: 'Understanding Place Value', description: 'Grasp the concept of ones, tens, and hundreds.' },
      { id: '2', title: 'Comparing Numbers', description: 'Learn to compare numbers using <, >, and =.' },
    ],
  },
  {
    id: '2',
    title: 'Chapter 2: Addition & Subtraction',
    lessons: [
      { id: '1', title: 'Basic Addition', description: 'Master the fundamentals of adding numbers.' },
      { id: '2', title: 'Basic Subtraction', description: 'Master the fundamentals of subtracting numbers.' },
    ],
  },
  {
    id: '3',
    title: 'Chapter 3: Multiplication',
    lessons: [
      { id: '1', title: 'Count Equal Groups', description: 'Understand multiplication as repeated addition.' },
      { id: '2', title: 'Array Builder', description: 'Use the Array Builder to visualize multiplication.', simulationComponent: 'ArrayBuilder' },
    ],
  },
  {
    id: '4',
    title: 'Chapter 4: Division',
    lessons: [{ id: '1', title: 'Understanding Division', description: 'Learn the basics of dividing numbers.' }],
  },
  {
    id: '5',
    title: 'Chapter 5: Time & Money',
    lessons: [{ id: '1', title: 'Telling Time', description: 'Learn to read analog and digital clocks.' }],
  },
  {
    id: '6',
    title: 'Chapter 6: Measurement',
    lessons: [{ id: '1', title: 'Units of Length', description: 'Understand inches, feet, and yards.' }],
  },
  {
    id: '7',
    title: 'Chapter 7: Data & Graphs',
    lessons: [{ id: '1', title: 'Bar Graphs', description: 'Learn to read and create bar graphs.' }],
  },
  {
    id: '8',
    title: 'Chapter 8: Fractions',
    lessons: [
      { id: '1', title: 'Intro to Fractions', description: 'What is a fraction?' },
      { id: '2', title: 'Fractions on a Number Line', description: 'Visualize fractions on a number line.' },
    ],
  },
  {
    id: '9',
    title: 'Chapter 9: Geometry',
    lessons: [{ id: '1', title: '2D Shapes', description: 'Identify common two-dimensional shapes.' }],
  },
  {
    id: '10',
    title: 'Chapter 10: Advanced Operations',
    lessons: [{ id: '1', title: 'Order of Operations', description: 'Learn about PEMDAS.' }],
  },
  {
    id: '11',
    title: 'Chapter 11: Decimals',
    lessons: [{ id: '1', title: 'Intro to Decimals', description: 'Understand the relationship between fractions and decimals.' }],
  },
  {
    id: '12',
    title: 'Chapter 12: Problem Solving',
    lessons: [{ id: '1', title: 'Word Problems', description: 'Apply your math skills to solve real-world problems.' }],
  },
];
