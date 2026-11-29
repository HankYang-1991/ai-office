// The order of work: every contract in the yard, grouped the way level select shows them.
import { firstSpan, ironCrossing } from './bridgeLevels.js';
import { fortGrum, glassGauntlet, wreckersSwing } from './demolitionLevels.js';
import { balloonFreight, counterweight, hillHauler, rocketPost } from './machineLevels.js';
import { sandbox } from './sandbox.js';
import { eggshell, skyScaffold, tremorProof } from './towerLevels.js';

export const LEVELS = [
  firstSpan,
  skyScaffold,
  fortGrum,
  hillHauler,
  ironCrossing,
  eggshell,
  wreckersSwing,
  counterweight,
  tremorProof,
  balloonFreight,
  glassGauntlet,
  rocketPost,
];

export const SANDBOX = sandbox;

export function levelById(id) {
  return id === sandbox.id ? sandbox : LEVELS.find((level) => level.id === id) ?? null;
}
