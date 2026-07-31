import {
  DuplicateDimensionIdError,
  DuplicateDimensionNameError,
  DuplicateDimensionSymbolError,
  DimensionNotFoundError,
} from "@/shared/errors/dimension";
import { Result, failure, success } from "@/shared/types/result";
import { DimensionRegistryMemento } from "../memento/configuration-memento/DimensionMemento";
import { Dimension } from "./Dimension";

export class DimensionRegistry {
  private dimensions: Map<string, Dimension> = new Map();

  constructor() {}

  public register(
    dimension: Dimension,
  ): Result<
    void,
    | DuplicateDimensionIdError
    | DuplicateDimensionNameError
    | DuplicateDimensionSymbolError
  > {
    if (this.dimensions.has(dimension.id)) {
      return failure(new DuplicateDimensionIdError(dimension.id));
    }

    if (
      Array.from(this.dimensions.values()).some(
        (otherDimension) => otherDimension.name === dimension.name,
      )
    ) {
      return failure(new DuplicateDimensionNameError(dimension.name));
    }

    if (
      Array.from(this.dimensions.values()).some(
        (otherDimension) => otherDimension.symbol === dimension.symbol,
      )
    ) {
      return failure(new DuplicateDimensionSymbolError(dimension.symbol));
    }

    this.dimensions.set(dimension.id, dimension);
    return success();
  }

  public unregister(id: string): Result<void, DimensionNotFoundError> {
    if (!this.dimensions.has(id)) {
      return failure(new DimensionNotFoundError(id));
    }
    this.dimensions.delete(id);
    return success();
  }

  public get(id: string): Dimension | undefined {
    return this.dimensions.get(id);
  }

  public getDimensions(): Dimension[] {
    return Array.from(this.dimensions.values());
  }

  // -- Utilities -- //

  public clone(): DimensionRegistry {
    const clonedRegistry = new DimensionRegistry();
    for (const dimension of this.dimensions.values()) {
      const clonedDimension = new Dimension(
        dimension.id,
        dimension.name,
        dimension.symbol,
      );
      clonedRegistry.register(clonedDimension);
    }
    return clonedRegistry;
  }

  // -- Memento -- //

  public createMemento(): DimensionRegistryMemento {
    return {
      dimensions: Array.from(this.dimensions.values()).map((value) =>
        value.createMemento(),
      ),
    };
  }

  public static restore(memento: DimensionRegistryMemento): DimensionRegistry {
    const registry = new DimensionRegistry();
    for (const dimensionMemento of memento.dimensions) {
      registry.register(Dimension.restore(dimensionMemento));
    }
    return registry;
  }
}
