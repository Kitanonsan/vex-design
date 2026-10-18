import { Prefix } from "@/shared/types/prefix/prefix";
import { UnitRegistry } from "./UnitRegistry";
import {
  UnitNotFoundError,
  UnitZeroExponentError,
  UnitUnsupportedPrefixError,
  IncompatibleUnitDimensionError,
} from "@/shared/errors/unit";
import { Result, failure, success } from "@/shared/types/result";
import { hasSameDimensions } from "../dimension/DerivedDimension";
import { UnitComponentMemento } from "../memento/configuration-memento/UnitMemento";

/**
 * Represents extended structure of a **Unit** by combining a unit, a prefix, and an exponent power.
 */
export class UnitComponent {
  private constructor(
    /**
     * A reference to the unit.
     */
    public unitId: string,
    /**
     * A prefix indicating multiples or fractions of the unit.
     * @example "k" denoting multiplication by 10³.
     */
    public prefix: Prefix,
    /**
     * The exponent power to which the base unit is raised.
     * @example 2 for a squared unit (e.g., m²), or -1 for an inverse unit (e.g., s⁻¹).
     */
    public readonly power: number,
  ) {}

  /**
   * Create an extended structure of unit.
   * @param {string} unitId - a unit ID.
   * @param {Prefix} prefix - a prefix.
   * @param {number} power - a exponent power.
   * @param {UnitRegistry} unitRegistry - a registry map containing unit definitions.
   */
  public static create(
    unitId: string,
    prefix: Prefix,
    power: number,
    unitRegistry: UnitRegistry,
  ): Result<
    UnitComponent,
    UnitNotFoundError | UnitZeroExponentError | UnitUnsupportedPrefixError
  > {
    const unit = unitRegistry.get(unitId);

    if (!unit) {
      return failure(new UnitNotFoundError(unitId));
    }
    if (power === 0) {
      return failure(new UnitZeroExponentError());
    }
    if (prefix !== "" && !unit.isPrefixable) {
      return failure(new UnitUnsupportedPrefixError(unit.symbol, prefix));
    }

    return success(new UnitComponent(unitId, prefix, power));
  }

  /**
   * Change the prefix of the unit component.
   * @param {Prefix} newPrefix - a prefix to change.
   * @param {UnitRegistry} unitRegistry -a  registry map containing unit definitions.
   * @throws {UnitUnsupportedPrefixError} if the unit doesn't allow to have a prefix.
   */
  public changePrefix(
    newPrefix: Prefix,
    unitRegistry: UnitRegistry,
  ): Result<void, UnitNotFoundError | UnitUnsupportedPrefixError> {
    const unit = unitRegistry.get(this.unitId);

    if (!unit) {
      return failure(new UnitNotFoundError(this.unitId));
    }

    if (newPrefix !== "" && !unit.isPrefixable) {
      return failure(new UnitUnsupportedPrefixError(unit.name, newPrefix));
    }

    this.prefix = newPrefix;
    return success();
  }

  /**
   * Change a unit in an unit component to other unit having same dimensions.
   * @param {string} newUnitId - ID of new unit.
   * @param {UnitRegistry} unitRegistry - A registry map containing unit definitions.
   * @throws {IncompatibleUnitDimensionError} if the unit to change have different dimensions from the current unit.
   */
  public changeUnit(
    newUnitId: string,
    unitRegistry: UnitRegistry,
  ): Result<void, UnitNotFoundError | IncompatibleUnitDimensionError> {
    const unit = unitRegistry.get(this.unitId);
    if (!unit) {
      return failure(new UnitNotFoundError(this.unitId));
    }
    const newUnit = unitRegistry.get(newUnitId);
    if (!newUnit) {
      return failure(new UnitNotFoundError(newUnitId));
    }

    if (!hasSameDimensions(unit.derivedDimension, newUnit.derivedDimension)) {
      return failure(
        new IncompatibleUnitDimensionError(unit.symbol, newUnit.symbol),
      );
    }

    this.unitId = newUnitId;
    if (!newUnit.isPrefixable) {
      this.prefix = "";
    }
    return success();
  }

  // -- Utilities -- //

  public clone(): UnitComponent {
    return new UnitComponent(this.unitId, this.prefix, this.power);
  }

  // -- Memento -- //

  public createMemento(): UnitComponentMemento {
    return {
      unitId: this.unitId,
      prefix: this.prefix,
      power: this.power,
    };
  }

  public static restore(memento: UnitComponentMemento): UnitComponent {
    return new UnitComponent(
      memento.unitId,
      memento.prefix as Prefix,
      memento.power,
    );
  }
}
