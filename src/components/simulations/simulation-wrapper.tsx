
import type { Lesson, Chapter } from '@/lib/syllabus';
import AreaOptimizer from './area-optimizer';
import ArrayBuilder from './array-builder';
import RoundingRadar from './rounding-radar';
import GreatEstimate from './great-estimate';
import BreakApartBuilder from './break-apart-builder';
import MentalMathMatrix from './mental-math-matrix';
import PlaceValueVault from './place-value-vault';
import BarGraphBattler from './bar-graph-battler';
import PixelPictureGraph from './pixel-picture-graph';
import LinePlotLaser from './line-plot-laser';
import DataDetective from './data-detective';
import SurveySatellite from './survey-satellite';
import EqualGroupExplorer from './equal-group-explorer';
import NumberLineJumper from './number-line-jumper';
import TheRepeater from './the-repeater';
import CommutativeFlip from './commutative-flip';
import DistributiveLaser from './distributive-laser';
import PatternPulse from './pattern-pulse';
import FactFire from './fact-fire';
import AssociativeLink from './associative-link';
import MultiplyOrBust from './multiply-or-bust';
import MultiplesOf10Thruster from './multiples-of-10-thruster';
import UnknownVariable from './unknown-variable';
import GridMaster from './grid-master';
import WordProblemWar from './word-problem-war';
import InverseInvaders from './inverse-invaders';
import BarModelBalancer from './bar-model-balancer';
import ZeroLaw from './zero-law';
import TwoStepTakedown from './two-step-takedown';
import OrderOfOpsOps from './order-of-ops-ops';
import FactFamilyTree from './fact-family-tree';
import DivisionDash from './division-dash';
import FractionSlicer from './fraction-slicer';
import UnitFractionUnit from './unit-fraction-unit';
import NumberLineNavigator from './number-line-navigator';
import WholesAndParts from './wholes-and-parts';
import FractionFusionLab from './fraction-fusion-lab';
import GreatComparison from './great-comparison';
import EquivalentEngine from './equivalent-engine';
import NumeratorKnight from './numerator-knight';
import DenominatorDuel from './denominator-duel';
import FractionSorter from './fraction-sorter';
import TimeTeller from './time-teller';
import IntervalInbox from './interval-inbox';
import LiquidLab from './liquid-lab';
import GramGramScale from './gram-gram-scale';
import RulerRun from './ruler-run';
import PerimeterPatrol from './perimeter-patrol';
import AreaArchitect from './area-architect';
import PolygonPolisher from './polygon-polisher';
import AngleAim from './angle-aim';
import QuadrilateralQuest from './quadrilateral-quest';
import TriangleTracker from './triangle-tracker';
import ShapeShader from './shape-shader';

type SimulationWrapperProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function SimulationWrapper({ lesson, chapter }: SimulationWrapperProps) {
  const props = { lesson, chapter };
  switch (lesson.simulationComponent) {
    case 'AreaOptimizer':
      return <AreaOptimizer {...props} />;
    case 'ArrayBuilder':
      return <ArrayBuilder {...props} />;
    case 'RoundingRadar':
      return <RoundingRadar {...props} />;
    case 'GreatEstimate':
      return <GreatEstimate {...props} />;
    case 'BreakApartBuilder':
      return <BreakApartBuilder {...props} />;
    case 'MentalMathMatrix':
      return <MentalMathMatrix {...props} />;
    case 'PlaceValueVault':
      return <PlaceValueVault {...props} />;
    case 'BarGraphBattler':
      return <BarGraphBattler {...props} />;
    case 'PixelPictureGraph':
      return <PixelPictureGraph {...props} />;
    case 'LinePlotLaser':
      return <LinePlotLaser {...props} />;
    case 'DataDetective':
      return <DataDetective {...props} />;
    case 'SurveySatellite':
      return <SurveySatellite {...props} />;
    case 'EqualGroupExplorer':
      return <EqualGroupExplorer {...props} />;
    case 'NumberLineJumper':
      return <NumberLineJumper {...props} />;
    case 'TheRepeater':
      return <TheRepeater {...props} />;
    case 'CommutativeFlip':
      return <CommutativeFlip {...props} />;
    case 'DistributiveLaser':
      return <DistributiveLaser {...props} />;
    case 'PatternPulse':
      return <PatternPulse {...props} />;
    case 'FactFire':
      return <FactFire {...props} />;
    case 'AssociativeLink':
      return <AssociativeLink {...props} />;
    case 'MultiplyOrBust':
      return <MultiplyOrBust {...props} />;
    case 'MultiplesOf10Thruster':
      return <MultiplesOf10Thruster {...props} />;
    case 'UnknownVariable':
      return <UnknownVariable {...props} />;
    case 'GridMaster':
      return <GridMaster {...props} />;
    case 'WordProblemWar':
      return <WordProblemWar {...props} />;
    case 'InverseInvaders':
      return <InverseInvaders {...props} />;
    case 'BarModelBalancer':
      return <BarModelBalancer {...props} />;
    case 'ZeroLaw':
      return <ZeroLaw {...props} />;
    case 'TwoStepTakedown':
      return <TwoStepTakedown {...props} />;
    case 'OrderOfOpsOps':
      return <OrderOfOpsOps {...props} />;
    case 'FactFamilyTree':
      return <FactFamilyTree {...props} />;
    case 'DivisionDash':
      return <DivisionDash {...props} />;
    case 'FractionSlicer':
      return <FractionSlicer {...props} />;
    case 'UnitFractionUnit':
      return <UnitFractionUnit {...props} />;
    case 'NumberLineNavigator':
      return <NumberLineNavigator {...props} />;
    case 'WholesAndParts':
      return <WholesAndParts {...props} />;
    case 'FractionFusionLab':
      return <FractionFusionLab {...props} />;
    case 'GreatComparison':
      return <GreatComparison {...props} />;
    case 'EquivalentEngine':
      return <EquivalentEngine {...props} />;
    case 'NumeratorKnight':
      return <NumeratorKnight {...props} />;
    case 'DenominatorDuel':
      return <DenominatorDuel {...props} />;
    case 'FractionSorter':
      return <FractionSorter {...props} />;
    case 'TimeTeller':
      return <TimeTeller {...props} />;
    case 'IntervalInbox':
      return <IntervalInbox {...props} />;
    case 'LiquidLab':
      return <LiquidLab {...props} />;
    case 'GramGramScale':
      return <GramGramScale {...props} />;
    case 'RulerRun':
      return <RulerRun {...props} />;
    case 'PerimeterPatrol':
      return <PerimeterPatrol {...props} />;
    case 'AreaArchitect':
      return <AreaArchitect {...props} />;
    case 'PolygonPolisher':
      return <PolygonPolisher {...props} />;
    case 'AngleAim':
      return <AngleAim {...props} />;
    case 'QuadrilateralQuest':
      return <QuadrilateralQuest {...props} />;
    case 'TriangleTracker':
      return <TriangleTracker {...props} />;
    case 'ShapeShader':
      return <ShapeShader {...props} />;
    default:
      return (
        <div className="flex items-center justify-center h-full min-h-[300px] text-center">
          <p className="text-muted-foreground">
            No interactive simulation available for this lesson.
            <br />
            Explore the concepts and mark as complete when you're ready!
          </p>
        </div>
      );
  }
}
