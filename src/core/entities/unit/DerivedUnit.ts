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
 * Represents a unit of measurement derived from the combination of **UnitComponent**.
 */
export class DerivedUnit {
  private constructor(
    /**
     * Combined base components expressing the derived unit.
     */
    private components: UnitComponent[],
  ) {}

  /**
   * Create a derived unit.
   * @param {{ unitId: string; prefix: Prefix; power: number }[]} components - Requisite unit components for representing the derived unit.
   * @param {UnitRegistry} unitRegistry - A registry map containing unit definitions.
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
   * Create a dimentionless unit.
   * @return {DerivedUnit} A derived unit with no unit component.
   */
  public static empty(): DerivedUnit {
    return new DerivedUnit([]);
  }

  /**
   * Reture a string of a derived unit.
   * @param {UnitRegistry} unitRegistry - a registry map containing unit definitions.
   */
  public toString(unitRegistry: UnitRegistry): string {
    if (this.components.length === 0) return "[]";

    // format a unit component in [prefix symbol ^ power] format.
    const formatComp = (
      comp: UnitComponent,
      absPower: boolean = false,
    ): string => {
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
   * Change a specific unit component.
   * @param {number} index - The index of the unit component.
   * @param {string} newUnitId - The new unit ID to change to.
   * @param {UnitRegistry} unitRegistry - a registry map containing unit definitions.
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
   * Change the prefix of a specific unit component.
   * @param {number} index - The index of the unit component.
   * @param {Prefix} newPrefix - The new prefix to change to.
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

  public isDimensionlessUnit(): boolean {
    return this.components.length === 0;
  }

  /**
   * Return a clone of the derived unit.
   * @return {DerivedUnit} a clone of the derived unit.
   */
  public clone(): DerivedUnit {
    return new DerivedUnit(this.components.map((c) => c.clone()));
  }

  public hasUnitId(unitId: string): boolean {
    return this.components.some((comp) => comp.unitId === unitId);
  }

  /**
   * Return unit IDs which not existing in a given unit registry.
   * @param {UnitRegistry} unitRegistry - A unit registry containing unit definitions.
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
 * Compute the derived dimension of a derived unit by aggregating the dimensions of its components, taking into account their respective powers.
 * @param {DerivedUnit} unit - A derived unit to be computed.
 * @param {UnitRegistry} unitRegistry - A unit registry containing unit definitions.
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
 * Check if two derived units having same dimesion.
 * @param {DerivedUnit} u1 - The first **DerivedUnit**.
 * @param {DerivedUnit} u2 - The second **DerivedUnit**.
 * @param {UnitRegistry} unitRegistry - A registry map containing unit definitions.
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
 * Compute a total factor of a given derived unit, which is aggregating of unit conversion factors to their base, their prefixes, and their exponents.
 * @param {DerivedUnit} derivedUnit - A derived unit to be computed.
 * @param {UnitRegistry} unitRegistry -  A registry map containing unit definitions.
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
 * Compute a conversion factor from a base derived unit to a target derived unit.
 * @param {DerivedUnit} base - The base **DerivedUnit**.
 * @param {DerivedUnit} target - The target **DerivedUnit**.
 * @param {UnitRegistry} unitRegistry - A registry map containing unit definitions.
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
 * Convert a value in base unit to target unit.
 * @param {number} value - A value in base unit.
 * @param {DerivedUnit} base - The base unit.
 * @param {DerivedUnit} target - The target unit.
 * @param {UnitRegistry} unitRegistry - A registry map containing unit definitions.
 * @return {number} A new value in target unit.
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
