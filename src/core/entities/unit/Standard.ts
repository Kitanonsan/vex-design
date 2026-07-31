import { STANDARD_DIMENSIONS } from "../dimension/Standard";
import { Unit } from "./Unit";
import { UnitRegistry } from "./UnitRegistry";

export const STANDARD_UNITS: UnitRegistry = new UnitRegistry();

/** SI Units */
STANDARD_UNITS.register(
  new Unit(
    "m",
    "meter",
    "m",
    new Map([[STANDARD_DIMENSIONS.get("Length")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "s",
    "second",
    "s",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "g",
    "gram",
    "g",
    new Map([[STANDARD_DIMENSIONS.get("Mass")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "K",
    "kelvin",
    "K",
    new Map([[STANDARD_DIMENSIONS.get("Temperature")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "A",
    "ampere",
    "A",
    new Map([[STANDARD_DIMENSIONS.get("Electric Current")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "mol",
    "mole",
    "mol",
    new Map([[STANDARD_DIMENSIONS.get("Amount of Substance")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "cd",
    "candela",
    "cd",
    new Map([[STANDARD_DIMENSIONS.get("Luminous Intensity")!.id, 1]]),
    1,
    true,
  ),
);

//** Angle Units */
STANDARD_UNITS.register(
  new Unit(
    "rad",
    "radian",
    "rad",
    new Map([[STANDARD_DIMENSIONS.get("Angle")!.id, 1]]),
    1,
    true,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "deg",
    "degree",
    "deg",
    new Map([[STANDARD_DIMENSIONS.get("Angle")!.id, 1]]),
    0.0174533,
    false,
  ),
);

//** Imperial Units */
STANDARD_UNITS.register(
  new Unit(
    "in",
    "inch",
    "in",
    new Map([[STANDARD_DIMENSIONS.get("Length")!.id, 1]]),
    0.0254,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "ft",
    "foot",
    "ft",
    new Map([[STANDARD_DIMENSIONS.get("Length")!.id, 1]]),
    0.3048,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "yd",
    "yard",
    "yd",
    new Map([[STANDARD_DIMENSIONS.get("Length")!.id, 1]]),
    0.9144,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "mi",
    "mile",
    "mi",
    new Map([[STANDARD_DIMENSIONS.get("Length")!.id, 1]]),
    1609.34,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "lb",
    "pound",
    "lb",
    new Map([[STANDARD_DIMENSIONS.get("Mass")!.id, 1]]),
    0.453592,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "oz",
    "ounce",
    "oz",
    new Map([[STANDARD_DIMENSIONS.get("Mass")!.id, 1]]),
    0.0283495,
    false,
  ),
);

//** Time Units */
STANDARD_UNITS.register(
  new Unit(
    "min",
    "minute",
    "min",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    60,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "hr",
    "hour",
    "hr",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    3600,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "day",
    "day",
    "day",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    86400,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "week",
    "week",
    "week",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    604800,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "month",
    "month",
    "month",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    2592000,
    false,
  ),
);
STANDARD_UNITS.register(
  new Unit(
    "year",
    "year",
    "year",
    new Map([[STANDARD_DIMENSIONS.get("Time")!.id, 1]]),
    31536000,
    false,
  ),
);
