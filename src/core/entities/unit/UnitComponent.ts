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
 * Extended structure of a base unit.
 * It is constructed by combining a base unit ID, a prefix, and an exponent power.
 * * @example
 * If the base unit is "m" and its ID is "49de59fe-aba2-410b-b201-882e4e6de67e":
 * To construct "km²" -> unitId: "49de59fe-aba2-410b-b201-882e4e6de67e", prefix: "k", power: 2
 */
export class UnitComponent {
  private constructor(
    /** The referencing identifier of the base unit.*/
    public unitId: string,
    /** A unit prefix indicating multiples or fractions of the base unit.
     * @example "k" denoting multiplication by 10³.
     */
    public prefix: Prefix,
    /**
     * The exponent power to which the base unit is raised.
     * @example 2 for a squared unit (e.g., km²), or -1 for an inverse unit (e.g., s⁻¹).
     */
    public readonly power: number,
  ) {}

  /**
   * Creates an extended unit component instance.
   * @param {string} unitId - The referencing ID of the base unit.
   * @param {Prefix} prefix - The unit prefix multiplier.
   * @param {number} power - The dimensional exponent power.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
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
   * If the unit doesn't allow to have a prefix, an error occurs.
   * @param {Prefix} newPrefix - The required prefix.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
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
   *
   * Change the referencing unit ID to new ID having same dimensions.
   * If new unit ID doesn't have same dimensions, an error occurs.
   * @param {string} newUnitId - The required unit ID.
   * @param {UnitRegistry} unitRegistry - The registry map containing all available unit definitions.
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

  /**
   * Return the clone of the unit component.
   */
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
