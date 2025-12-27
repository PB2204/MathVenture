
import type { Lesson } from '@/lib/syllabus';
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
};

export default function SimulationWrapper({ lesson }: SimulationWrapperProps) {
  switch (lesson.simulationComponent) {
    case 'AreaOptimizer':
      return <AreaOptimizer />;
    case 'ArrayBuilder':
      return <ArrayBuilder />;
    case 'RoundingRadar':
      return <RoundingRadar />;
    case 'GreatEstimate':
      return <GreatEstimate />;
    case 'BreakApartBuilder':
      return <BreakApartBuilder />;
    case 'MentalMathMatrix':
      return <MentalMathMatrix />;
    case 'PlaceValueVault':
      return <PlaceValueVault />;
    case 'BarGraphBattler':
      return <BarGraphBattler />;
    case 'PixelPictureGraph':
      return <PixelPictureGraph />;
    case 'LinePlotLaser':
      return <LinePlotLaser />;
    case 'DataDetective':
      return <DataDetective />;
    case 'SurveySatellite':
      return <SurveySatellite />;
    case 'EqualGroupExplorer':
      return <EqualGroupExplorer />;
    case 'NumberLineJumper':
      return <NumberLineJumper />;
    case 'TheRepeater':
      return <TheRepeater />;
    case 'CommutativeFlip':
      return <CommutativeFlip />;
    case 'DistributiveLaser':
      return <DistributiveLaser />;
    case 'PatternPulse':
      return <PatternPulse />;
    case 'FactFire':
      return <FactFire />;
    case 'AssociativeLink':
      return <AssociativeLink />;
    case 'MultiplyOrBust':
      return <MultiplyOrBust />;
    case 'MultiplesOf10Thruster':
      return <MultiplesOf10Thruster />;
    case 'UnknownVariable':
      return <UnknownVariable />;
    case 'GridMaster':
      return <GridMaster />;
    case 'WordProblemWar':
      return <WordProblemWar />;
    case 'InverseInvaders':
      return <InverseInvaders />;
    case 'BarModelBalancer':
      return <BarModelBalancer />;
    case 'ZeroLaw':
      return <ZeroLaw />;
    case 'TwoStepTakedown':
      return <TwoStepTakedown />;
    case 'OrderOfOpsOps':
      return <OrderOfOpsOps />;
    case 'FactFamilyTree':
      return <FactFamilyTree />;
    case 'DivisionDash':
      return <DivisionDash />;
    case 'FractionSlicer':
      return <FractionSlicer />;
    case 'UnitFractionUnit':
      return <UnitFractionUnit />;
    case 'NumberLineNavigator':
      return <NumberLineNavigator />;
    case 'WholesAndParts':
      return <WholesAndParts />;
    case 'FractionFusionLab':
      return <FractionFusionLab />;
    case 'GreatComparison':
      return <GreatComparison />;
    case 'EquivalentEngine':
      return <EquivalentEngine />;
    case 'NumeratorKnight':
      return <NumeratorKnight />;
    case 'DenominatorDuel':
      return <DenominatorDuel />;
    case 'FractionSorter':
      return <FractionSorter />;
    case 'TimeTeller':
      return <TimeTeller />;
    case 'IntervalInbox':
      return <IntervalInbox />;
    case 'LiquidLab':
      return <LiquidLab />;
    case 'GramGramScale':
      return <GramGramScale />;
    case 'RulerRun':
      return <RulerRun />;
    case 'PerimeterPatrol':
      return <PerimeterPatrol />;
    case 'AreaArchitect':
      return <AreaArchitect />;
    case 'PolygonPolisher':
      return <PolygonPolisher />;
    case 'AngleAim':
      return <AngleAim />;
    case 'QuadrilateralQuest':
      return <QuadrilateralQuest />;
    case 'TriangleTracker':
      return <TriangleTracker />;
    case 'ShapeShader':
      return <ShapeShader />;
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
