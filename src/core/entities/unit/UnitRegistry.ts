import { failure, Result, success } from "@/shared/types/result";
import { Unit } from "./Unit";
import {
  DuplicateUnitIdError,
  DuplicateUnitNameError,
  DuplicateUnitSymbolError,
  UnitNotFoundError,
} from "@/shared/errors/unit";
import { hasSameDimensions } from "../dimension/DerivedDimension";
import { UnitRegistryMemento } from "../memento/configuration-memento/UnitMemento";

export class UnitRegistry {
  private units: Map<string, Unit> = new Map();

  constructor() {}

  public register(
    unit: Unit,
  ): Result<
    void,
    DuplicateUnitIdError | DuplicateUnitNameError | DuplicateUnitSymbolError
  > {
    if (this.units.has(unit.id)) {
      return failure(new DuplicateUnitIdError(unit.id));
    }

    if (
      Array.from(this.units.values()).some((otherUnit) => {
        otherUnit.name === unit.name;
      })
    ) {
      return failure(new DuplicateUnitNameError(unit.name));
    }

    if (
      Array.from(this.units.values()).some(
        (otherUnit) => otherUnit.symbol === unit.symbol,
      )
    ) {
      return failure(new DuplicateUnitSymbolError(unit.symbol));
    }

    this.units.set(unit.id, unit);
    return success();
  }

  public unregister(id: string): Result<void, UnitNotFoundError> {
    if (!this.units.has(id)) {
      return failure(new UnitNotFoundError(id));
    }
    this.units.delete(id);
    return success();
  }

  public get(id: string): Unit | undefined {
    return this.units.get(id);
  }

  public has(id: string): boolean {
    return this.units.has(id);
  }

  public getUnits(): Unit[] {
    return Array.from(this.units.values());
  }

  // -- Additional queries -- //

  public unregisterByDimensionId(dimensionId: string): void {
    const unitsToDelete: string[] = [];
    this.units.forEach((unit, key) => {
      if (unit.hasDimensionId(dimensionId)) {
        unitsToDelete.push(key);
      }
    });

    unitsToDelete.forEach((key) => {
      this.units.delete(key);
    });
  }

  public getSameDimensionUnits(unitId: string): Unit[] {
    const unit = this.units.get(unitId);

    if (!unit) {
      return [];
    }

    const sameDimensionUnits: Unit[] = [];

    this.units.forEach((otherUnit) => {
      if (otherUnit.id !== unitId) {
        if (
          hasSameDimensions(otherUnit.derivedDimension, unit.derivedDimension)
        ) {
          sameDimensionUnits.push(otherUnit);
        }
      }
    });

    return sameDimensionUnits;
  }

  public getSameDimensionUnitIds(unitId: string): string[] {
    const unit = this.units.get(unitId);

    if (!unit) {
      return [];
    }

    const sameDimensionUnits: string[] = [];

    this.units.forEach((otherUnit) => {
      if (otherUnit.id !== unitId) {
        if (
          hasSameDimensions(otherUnit.derivedDimension, unit.derivedDimension)
        ) {
          sameDimensionUnits.push(otherUnit.id);
        }
      }
    });

    return sameDimensionUnits;
  }

  public getUnitsByDimensionId(dimensionId: string): Unit[] {
    const units: Unit[] = [];
    for (const unit of this.units.values()) {
      if (unit.hasDimensionId(dimensionId)) {
        units.push(unit);
      }
    }
    return units;
  }

  public getUnitIdsByDimensionId(dimensionId: string): string[] {
    const unitIds: string[] = [];
    for (const unit of this.units.values()) {
      if (unit.hasDimensionId(dimensionId)) {
        unitIds.push(unit.id);
      }
    }
    return unitIds;
  }

  // -- Utilities -- //

  public clone(): UnitRegistry {
    const clonedRegistry = new UnitRegistry();
    for (const unit of this.units.values()) {
      const clonedUnit = new Unit(
        unit.id,
        unit.name,
        unit.symbol,
        new Map(unit.derivedDimension),
        unit.conversionFactor,
        unit.isPrefixable,
      );
      clonedRegistry.register(clonedUnit);
    }
    return clonedRegistry;
  }

  // -- Memento -- //

  public createMemento(): UnitRegistryMemento {
    return {
      units: Array.from(this.units.values()).map((value) =>
        value.createMemento(),
      ),
    };
  }

  public static restore(memento: UnitRegistryMemento): UnitRegistry {
    const registry = new UnitRegistry();
    for (const unitMemento of memento.units) {
      registry.register(Unit.restore(unitMemento));
    }
    return registry;
  }
}
