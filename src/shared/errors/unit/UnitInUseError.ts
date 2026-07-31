import { UnitError } from "./UnitError";

type parameterId = string;
type componentId = string;
type localParameterId = string;

export class UnitInUseError extends UnitError {
  constructor(
    unitId: string,
    public readonly usedByEdge: boolean,
    public readonly usedByParameterIds: parameterId[],
    public readonly usedByComponents: [componentId, localParameterId[]][],
  ) {
    const lines: string[] = [`Unit '${unitId}' is in use:`];

    if (usedByEdge) {
      lines.push("  Edge");
    }

    if (usedByParameterIds.length > 0) {
      lines.push(`  Parameters: ${usedByParameterIds.join(", ")}`);
    }

    if (usedByComponents.length > 0) {
      usedByComponents.forEach(([compId, paramIds]) => {
        lines.push(`  Component '${compId}': ${paramIds.join(", ")}`);
      });
    }

    super(lines.join("\n"));
    this.name = "UnitInUseError";
    Object.setPrototypeOf(this, UnitInUseError.prototype);
  }
}
