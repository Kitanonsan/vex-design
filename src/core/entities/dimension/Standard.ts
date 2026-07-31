import { Dimension } from "./Dimension";
import { DimensionRegistry } from "./DimensionRegistry";

export const STANDARD_DIMENSIONS: DimensionRegistry = new DimensionRegistry();

STANDARD_DIMENSIONS.register(new Dimension("Length", "Length", "L"));
STANDARD_DIMENSIONS.register(new Dimension("Time", "Time", "T"));
STANDARD_DIMENSIONS.register(new Dimension("Mass", "Mass", "M"));
STANDARD_DIMENSIONS.register(
  new Dimension("Temperature", "Temperature", "\\theta"),
);
STANDARD_DIMENSIONS.register(
  new Dimension("Electric Current", "Electric Current", "I"),
);
STANDARD_DIMENSIONS.register(
  new Dimension("Amount of Substance", "Amount of Substance", "N"),
);
STANDARD_DIMENSIONS.register(
  new Dimension("Luminous Intensity", "Luminous Intensity", "J"),
);
STANDARD_DIMENSIONS.register(new Dimension("Angle", "Angle", "Angle"));
