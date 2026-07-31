import { Prefix, PREFIXES } from "@/shared/types/prefix/prefix";
import { UnitComponent } from "./UnitComponent";
import { UnitRegistry } from "./UnitRegistry";
import {
  UnitNotFoundError,
  UnitZeroExponentError,
  UnitUnsupportedPrefixError,
  DerivedUnitIndexOutOfBoundError,
  IncompatibleUnitDimensionError,
} from "@/shared/errors/unit";
import { Result, failure, success } from "@/shared/types/result";
import {
  DerivedDimension,
  hasSameDimensions,
} from "../dimension/DerivedDimension";
import { DerivedUnitMemento } from "../memento/configuration-memento/UnitMemento";

/**
 * Constructed entity, which is formed by combining unit components,
 * expressing physical quantities.
 * @example
 * For representing "km/s", Construct the derived unit whose components are
 * [{unitId: "49de59fe-aba2-410b-b201-882e4e6de67e", prefix: "k", power: 1} ,
 * {unitId: "142886aa-30fb-4e9c-a86f-4428f2825024", prefix: "", power: 1}]
 * ,which "49de59fe-aba2-410b-b201-882e4e6de67e" is the referencing ID of unit "m" and
 * "142886aa-30fb-4e9c-a86f-4428f2825024" is the referencing ID of unit "s".
 */
export class DerivedUnit {
  private constructor(
    /**
     * Combined unit components representing a specific derived unit.
     */
    private components: UnitComponent[],
  ) {}

  /**
   * Creates a derived unit instance.
   * @param {{ unitId: string; prefix: Prefix; power: number }[]} components - unit components for representing a required derived unit.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
   */
  public static create(
    components: { unitId: string; prefix: Prefix; power: number }[],
    unitRegistry: UnitRegistry,
  ): Result<
    DerivedUnit,
    UnitNotFoundError | UnitZeroExponentError | UnitUnsupportedPrefixError
  > {
    if (components.length === 0) {
      return success(DerivedUnit.empty());
    }
    const unitComponents: UnitComponent[] = [];

    for (const comp of components) {
      const result = UnitComponent.create(
        comp.unitId,
        comp.prefix,
        comp.power,
        unitRegistry,
      );
      if (!result.success) return failure(result.error);
      unitComponents.push(result.value);
    }

    return success(new DerivedUnit(unitComponents));
  }

  /**
   *
   * A representation of dimensionless quantities.
   */
  public static empty(): DerivedUnit {
    return new DerivedUnit([]);
  }

  /**
   * Reture a string that expressing a derived unit in fractional form.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
   */
  public toString(unitRegistry: UnitRegistry): string {
    if (this.components.length === 0) return "[]";

    const formatComp = (comp: UnitComponent, absPower = false): string => {
      const unit = unitRegistry.get(comp.unitId);
      if (!unit) throw new UnitNotFoundError(comp.unitId);
      const p = absPower ? Math.abs(comp.power) : comp.power;
      return `[${comp.prefix}${unit.symbol}${p !== 1 ? `^${p}` : ""}]`;
    };

    const pos = this.components.filter((c) => c.power > 0);
    const neg = this.components.filter((c) => c.power < 0);

    const posPart = pos.map((c) => formatComp(c)).join("");
    const negPart = neg.map((c) => formatComp(c, true)).join("");

    if (pos.length > 0 && neg.length > 0) {
      return `${posPart} / ${negPart}`;
    } else if (pos.length > 0) {
      return posPart;
    } else {
      return `1 / ${negPart}`;
    }
  }

  /**
   *
   * Change specific unit to new unit which has the same dimension.
   * @param {number} index - index of old unit.
   * @param {string} newUnitId - ID of new unit.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
   */
  public changeUnit(
    index: number,
    newUnitId: string,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (index < 0 || index >= this.components.length) {
      return failure(new DerivedUnitIndexOutOfBoundError(index));
    }
    return this.components[index].changeUnit(newUnitId, unitRegistry);
  }

  /**
   *
   * Change the prefix of specific unit.
   * @param {number} index - index of required unit.
   * @param {Prefix} newPrefix - New prefix for unit.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
   */
  public changePrefix(
    index: number,
    newPrefix: Prefix,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (index < 0 || index >= this.components.length) {
      return failure(new DerivedUnitIndexOutOfBoundError(index));
    }
    return this.components[index].changePrefix(newPrefix, unitRegistry);
  }

  // -- Utilities -- //

  public getUnitComponents(): UnitComponent[] {
    return this.components.map((component) => component.clone());
  }

  public length(): number {
    return this.components.length;
  }

  public isDimensionless(): boolean {
    return this.components.length === 0;
  }

  /**
   * Return the clone of the derived unit.
   */
  public clone(): DerivedUnit {
    return new DerivedUnit(this.components.map((c) => c.clone()));
  }

  public hasUnitId(unitId: string): boolean {
    return this.components.some((comp) => comp.unitId === unitId);
  }

  /**
   *
   * Return unit IDs within unit components which are not in given registry.
   * @param {UnitRegistry} unitRegistry
   */
  public getInvalidUnitIds(unitRegistry: UnitRegistry): string[] {
    return [...this.components]
      .filter((component) => !unitRegistry.has(component.unitId))
      .map((c) => c.unitId);
  }

  // -- Memento -- //

  public createMemento(): DerivedUnitMemento {
    return {
      components: this.components.map((component) => component.createMemento()),
    };
  }

  public static restore(memento: DerivedUnitMemento): DerivedUnit {
    return new DerivedUnit(
      memento.components.map((component) => UnitComponent.restore(component)),
    );
  }
}

/**
 * Computes the derived dimension of a derived unit by aggregating the dimensions of its components,
 * taking into account their respective powers.
 * @param {DerivedUnit} unit - a given derived unit.
 * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
 */
export function computeDimension(
  unit: DerivedUnit,
  unitRegistry: UnitRegistry,
): Result<DerivedDimension, UnitNotFoundError> {
  const acc = new Map<string, number>();
  for (const component of unit.getUnitComponents()) {
    const currentUnit = unitRegistry.get(component.unitId);

    if (!currentUnit) {
      return failure(new UnitNotFoundError(component.unitId));
    }

    const currentUnitDimension = currentUnit.derivedDimension;

    currentUnitDimension.forEach((dimensionPower, dimensionId) => {
      const componentPower = component.power; // the exponent of the unit component in the derived unit definition
      const currentPowerInAcc = acc.get(dimensionId) || 0; // the accumulated exponent for this dimension from previously processed components

      //Current power in the accumulated dimension map + (dimension power from the current unit definition * exponent of the unit component in the derived unit)
      const newPower = currentPowerInAcc + dimensionPower * componentPower;

      if (newPower === 0) {
        acc.delete(dimensionId);
      } else {
        acc.set(dimensionId, newPower);
      }
    });
  }
  return success(acc);
}

/**
 *
 * Check if two derived units having same dimesion.
 * @param {DerivedUnit} u1 - first derived unit.
 * @param {DerivedUnit} u2 - second derived unit.
 * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
 */
export function isCompatibleDimension(
  u1: DerivedUnit,
  u2: DerivedUnit,
  unitRegistry: UnitRegistry,
): boolean {
  const result_1 = computeDimension(u1, unitRegistry);
  const result_2 = computeDimension(u2, unitRegistry);
  if (!result_1.success || !result_2.success) {
    return false;
  }
  return hasSameDimensions(result_1.value, result_2.value);
}

/**
 *
 * Compute a total factor of a given derived unit,
 * which is aggregating of unit conversion factors to their base, their prefixes, and their exponents.
 * @param {DerivedUnit} derivedUnit - derived unit.
 * @param {UnitRegistry} unitRegistry -  The registry map containing all available unit definitions.
 */
function computeTotalFactor(
  derivedUnit: DerivedUnit,
  unitRegistry: UnitRegistry,
): Result<number, UnitNotFoundError> {
  let acc = 1;
  for (const comp of derivedUnit.getUnitComponents()) {
    const currentUnit = unitRegistry.get(comp.unitId);

    if (!currentUnit) {
      return failure(new UnitNotFoundError(comp.unitId));
    }

    const prefixValue = PREFIXES[comp.prefix] ?? 1;
    const combinedBase = prefixValue * currentUnit.conversionFactor;

    acc *= combinedBase ** comp.power;
  }
  return success(acc);
}

/**
 *
 * Compute a conversion factor from a base unit to target unit.
 * @param {DerivedUnit} base - base derived unit
 * @param {DerivedUnit} target - target derived unit
 * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
 */
function computeConversionFactor(
  base: DerivedUnit,
  target: DerivedUnit,
  unitRegistry: UnitRegistry,
): Result<number, UnitNotFoundError | IncompatibleUnitDimensionError> {
  const baseDims = computeDimension(base, unitRegistry);
  if (!baseDims.success) {
    return failure(baseDims.error);
  }
  const targetDims = computeDimension(target, unitRegistry);
  if (!targetDims.success) {
    return failure(targetDims.error);
  }

  if (!hasSameDimensions(baseDims.value, targetDims.value)) {
    return failure(
      new IncompatibleUnitDimensionError(
        base.toString(unitRegistry),
        target.toString(unitRegistry),
      ),
    );
  }

  const baseFactorResult = computeTotalFactor(base, unitRegistry);
  const targetFactorResult = computeTotalFactor(target, unitRegistry);

  if (!baseFactorResult.success) {
    return failure(baseFactorResult.error);
  }
  if (!targetFactorResult.success) {
    return failure(targetFactorResult.error);
  }

  return success(baseFactorResult.value / targetFactorResult.value);
}

/**
 * Convert a value from one unit to another
 * @param {number} value - value in base unit.
 * @param {DerivedUnit} base - base unit .
 * @param {DerivedUnit} target - target unit.
 * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
 */
export function convertValue(
  value: number,
  base: DerivedUnit,
  target: DerivedUnit,
  unitRegistry: UnitRegistry,
): Result<number, UnitNotFoundError | IncompatibleUnitDimensionError> {
  const conversionFactorResult = computeConversionFactor(
    base,
    target,
    unitRegistry,
  );
  if (!conversionFactorResult.success) {
    return failure(conversionFactorResult.error);
  }
  return success(value * conversionFactorResult.value);
}
