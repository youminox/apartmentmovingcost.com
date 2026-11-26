import pricingData from "@/data/pricing.json";

export type ApartmentSizeKey = keyof typeof pricingData.apartmentSizes;
export type DistanceKey = keyof typeof pricingData.distances;
export type AccessKey = keyof typeof pricingData.accessTypes;
export type FurnitureLoadKey = keyof typeof pricingData.furnitureLoads;

export interface MovingEstimateInput {
  size: ApartmentSizeKey;
  distance: DistanceKey;
  access: AccessKey;
  furnitureLoad: FurnitureLoadKey;
  cityMultiplier?: number;
  cityName?: string;
  includeLongCarry?: boolean;
  includeSectionalOrKingBed?: boolean;
  includeHeavyAppliances?: boolean;
  includeFullMoverPacking?: boolean;
  includeDiyLoadingHelpers?: boolean;
}

export interface MovingEstimateResult {
  input: Required<Omit<MovingEstimateInput, "cityName">> & { cityName: string };
  sizeLabel: string;
  shortSizeLabel: string;
  sqFtRange: string;
  cubicFeet: number;
  weightLbs: number;
  crewSize: number;
  recommendedTruck: string;
  estimatedMoverHours: [number, number];
  hourlyCrewRate: [number, number];
  movers: {
    labor: [number, number];
    transportation: [number, number];
    materials: [number, number];
    total: [number, number];
  };
  diy: {
    labor: [number, number];
    transportation: [number, number];
    materials: [number, number];
    total: [number, number];
    truckBaseAndMiles: [number, number];
    estimatedFuel: number;
  };
  netDiySavings: [number, number];
  materialsKit: {
    smallBoxes: number;
    mediumBoxes: number;
    largeBoxes: number;
    wardrobeBoxes: number;
    tapeRolls: number;
    movingBlankets: number;
    mattressBags: number;
  };
}

export const PRICING_DATA = pricingData;

function roundDollar(val: number): number {
  return Math.round(val);
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export function calculateMovingEstimate(
  raw: MovingEstimateInput
): MovingEstimateResult {
  const size: ApartmentSizeKey =
    raw.size in pricingData.apartmentSizes ? raw.size : "1-bedroom";
  const distance: DistanceKey =
    raw.distance in pricingData.distances ? raw.distance : "local-15";
  const access: AccessKey =
    raw.access in pricingData.accessTypes ? raw.access : "ground-floor";
  const furnitureLoad: FurnitureLoadKey =
    raw.furnitureLoad in pricingData.furnitureLoads
      ? raw.furnitureLoad
      : "standard";
  const cityMultiplier = Math.max(
    0.75,
    Math.min(1.6, raw.cityMultiplier ?? 1.0)
  );
  const cityName = raw.cityName || "US National Average";

  const sizeInfo = pricingData.apartmentSizes[size];
  const distInfo = pricingData.distances[distance];
  const accessInfo = pricingData.accessTypes[access];
  const loadInfo = pricingData.furnitureLoads[furnitureLoad];

  const loadMult = loadInfo.multiplier;
  const cubicFeet = Math.round(sizeInfo.cubicFeet * loadMult);
  const weightLbs = Math.round(sizeInfo.weightLbs * loadMult);

  const hoursLow = roundHalf(
    sizeInfo.baseHours[0] * loadMult + accessInfo.extraHours[0]
  );
  const hoursHigh = roundHalf(
    sizeInfo.baseHours[1] * loadMult + accessInfo.extraHours[1]
  );

  const hourlyLow = roundDollar(sizeInfo.hourlyCrewRate[0] * cityMultiplier);
  const hourlyHigh = roundDollar(sizeInfo.hourlyCrewRate[1] * cityMultiplier);

  let addOnLaborLow = accessInfo.flatSurcharge[0] * cityMultiplier;
  let addOnLaborHigh = accessInfo.flatSurcharge[1] * cityMultiplier;

  if (raw.includeLongCarry) {
    addOnLaborLow += pricingData.addOns.longCarry.cost[0] * cityMultiplier;
    addOnLaborHigh += pricingData.addOns.longCarry.cost[1] * cityMultiplier;
  }
  if (raw.includeSectionalOrKingBed) {
    addOnLaborLow +=
      pricingData.addOns.sectionalOrKingBed.cost[0] * cityMultiplier;
    addOnLaborHigh +=
      pricingData.addOns.sectionalOrKingBed.cost[1] * cityMultiplier;
  }
  if (raw.includeHeavyAppliances) {
    addOnLaborLow +=
      pricingData.addOns.heavyAppliances.cost[0] * cityMultiplier;
    addOnLaborHigh +=
      pricingData.addOns.heavyAppliances.cost[1] * cityMultiplier;
  }

  let moversLaborLow = 0;
  let moversLaborHigh = 0;
  let moversTransportLow = 0;
  let moversTransportHigh = 0;

  if (!distInfo.isLongDistance) {
    moversLaborLow = hoursLow * hourlyLow + addOnLaborLow;
    moversLaborHigh = hoursHigh * hourlyHigh + addOnLaborHigh;
    // Travel hour + local truck/fuel dispatch fee
    moversTransportLow =
      sizeInfo.travelHours * hourlyLow +
      distInfo.moverTransportFee[0] * cityMultiplier;
    moversTransportHigh =
      sizeInfo.travelHours * hourlyHigh +
      distInfo.moverTransportFee[1] * cityMultiplier;
  } else {
    const perLb =
      "moverPerLbRate" in distInfo ? distInfo.moverPerLbRate : [0.35, 0.55];
    const linehaulLow = weightLbs * perLb[0] * (0.65 + 0.35 * cityMultiplier);
    const linehaulHigh = weightLbs * perLb[1] * (0.65 + 0.35 * cityMultiplier);
    moversLaborLow = linehaulLow * 0.52 + addOnLaborLow;
    moversLaborHigh = linehaulHigh * 0.52 + addOnLaborHigh;
    moversTransportLow =
      linehaulLow * 0.48 + distInfo.moverTransportFee[0] * cityMultiplier;
    moversTransportHigh =
      linehaulHigh * 0.48 + distInfo.moverTransportFee[1] * cityMultiplier;
  }

  const kit = sizeInfo.materialsKit;
  const moversMaterialsLow = raw.includeFullMoverPacking
    ? kit.moverPackedCost[0] * cityMultiplier
    : kit.amazonDiyCost[0];
  const moversMaterialsHigh = raw.includeFullMoverPacking
    ? kit.moverPackedCost[1] * cityMultiplier
    : kit.amazonDiyCost[1];

  const moversTotalLow =
    moversLaborLow + moversTransportLow + moversMaterialsLow;
  const moversTotalHigh =
    moversLaborHigh + moversTransportHigh + moversMaterialsHigh;

  // DIY Rental Truck Math
  const cityTruckFactor = 0.65 + 0.35 * cityMultiplier;
  const roundTripLocalMiles = distInfo.isLongDistance
    ? distInfo.miles
    : distInfo.miles * 2 + 10;
  const fuelGallons = roundTripLocalMiles / pricingData.truckMpg;
  const estimatedFuel = Math.max(
    18,
    roundDollar(fuelGallons * pricingData.fuelPricePerGallon)
  );

  const perMile = distInfo.isLongDistance
    ? sizeInfo.truckOneWayPerMile
    : sizeInfo.truckPerMileLocal;
  const waiverPerDay = [18, 32];

  const truckBaseLow =
    (sizeInfo.truckDailyBase[0] + waiverPerDay[0]) *
      distInfo.diyDays *
      cityTruckFactor +
    roundTripLocalMiles * perMile[0];
  const truckBaseHigh =
    (sizeInfo.truckDailyBase[1] + waiverPerDay[1]) *
      distInfo.diyDays *
      cityTruckFactor +
    roundTripLocalMiles * perMile[1];

  const diyTransportLow = truckBaseLow + estimatedFuel;
  const diyTransportHigh = truckBaseHigh + estimatedFuel;

  const diyLaborLow = raw.includeDiyLoadingHelpers
    ? pricingData.addOns.diyLoadingHelpers.cost[0] * cityMultiplier
    : 0;
  const diyLaborHigh = raw.includeDiyLoadingHelpers
    ? pricingData.addOns.diyLoadingHelpers.cost[1] * cityMultiplier
    : 0;

  const diyMaterialsLow = Math.round(kit.amazonDiyCost[0] * loadMult);
  const diyMaterialsHigh = Math.round(kit.amazonDiyCost[1] * loadMult);

  const diyTotalLow = diyLaborLow + diyTransportLow + diyMaterialsLow;
  const diyTotalHigh = diyLaborHigh + diyTransportHigh + diyMaterialsHigh;

  const saveLow = Math.max(90, roundDollar(moversTotalLow - diyTotalLow));
  const saveHigh = Math.max(
    saveLow + 120,
    roundDollar(moversTotalHigh - diyTotalHigh)
  );

  return {
    input: {
      size,
      distance,
      access,
      furnitureLoad,
      cityMultiplier,
      cityName,
      includeLongCarry: Boolean(raw.includeLongCarry),
      includeSectionalOrKingBed: Boolean(raw.includeSectionalOrKingBed),
      includeHeavyAppliances: Boolean(raw.includeHeavyAppliances),
      includeFullMoverPacking: Boolean(raw.includeFullMoverPacking),
      includeDiyLoadingHelpers: Boolean(raw.includeDiyLoadingHelpers),
    },
    sizeLabel: sizeInfo.label,
    shortSizeLabel: sizeInfo.shortLabel,
    sqFtRange: sizeInfo.sqFtRange,
    cubicFeet,
    weightLbs,
    crewSize: sizeInfo.crewSize,
    recommendedTruck: sizeInfo.recommendedTruck,
    estimatedMoverHours: [hoursLow, hoursHigh],
    hourlyCrewRate: [hourlyLow, hourlyHigh],
    movers: {
      labor: [roundDollar(moversLaborLow), roundDollar(moversLaborHigh)],
      transportation: [
        roundDollar(moversTransportLow),
        roundDollar(moversTransportHigh),
      ],
      materials: [
        roundDollar(moversMaterialsLow),
        roundDollar(moversMaterialsHigh),
      ],
      total: [roundDollar(moversTotalLow), roundDollar(moversTotalHigh)],
    },
    diy: {
      labor: [roundDollar(diyLaborLow), roundDollar(diyLaborHigh)],
      transportation: [
        roundDollar(diyTransportLow),
        roundDollar(diyTransportHigh),
      ],
      materials: [roundDollar(diyMaterialsLow), roundDollar(diyMaterialsHigh)],
      total: [roundDollar(diyTotalLow), roundDollar(diyTotalHigh)],
      truckBaseAndMiles: [roundDollar(truckBaseLow), roundDollar(truckBaseHigh)],
      estimatedFuel,
    },
    netDiySavings: [saveLow, saveHigh],
    materialsKit: {
      smallBoxes: Math.round(kit.smallBoxes * loadMult),
      mediumBoxes: Math.round(kit.mediumBoxes * loadMult),
      largeBoxes: Math.round(kit.largeBoxes * loadMult),
      wardrobeBoxes: kit.wardrobeBoxes,
      tapeRolls: kit.tapeRolls,
      movingBlankets: kit.movingBlankets,
      mattressBags: kit.mattressBags,
    },
  };
}
