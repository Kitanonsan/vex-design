import {
  DerivedUnitIndexOutOfBoundError,
  UnitNotFoundError,
  IncompatibleUnitDimensionError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { Result } from "@/shared/types/result";
import { Prefix } from "@/shared/types/prefix/prefix";
import { Quantity } from "../../unit/Quantity";
import { UnitRegistry } from "../../unit/UnitRegistry";
import { DerivedUnit, isCompatibleDimension } from "../../unit/DerivedUnit";
import { ProjectEdgeMemento } from "../../memento/project-memento/ProjectEdgeMemento";
import { QuantityMemento } from "../../memento/configuration-memento/QuantityMemento";

/**
 * A connection between nodes in graph.
 * It contains value and unit, which will be used as computational context for simulation.
 */
export class ProjectEdge {
  private constructor(
    public readonly id: string,
    public readonly source: string,
    public readonly sourceHandle: string,
    public readonly target: string,
    public readonly targetHandle: string,
    private quantity: Quantity,
  ) {}

  /**
   * Create a connection between nodes.
   * @param id - ID of connection
   * @param source - ID of source node
   * @param sourceHandle - ID of source node handle
   * @param target - ID of target node
   * @param targetHandle - ID of target node handle
   * @param quantity - Edge quantity
   */
  public static create(
    id: string,
    source: string,
    sourceHandle: string,
    target: string,
    targetHandle: string,
    quantity: Quantity,
  ): ProjectEdge {
    return new ProjectEdge(id, source, sourceHandle, target, targetHandle, {
      value: quantity.value,
      unit: quantity.unit.clone(),
    });
  }

  public updateValue(value: number) {
    this.quantity.value = value;
  }

  /**
   * Chane a unit to new dimensional equivalence unit.
   * @param index - Index of the unit to be changed
   * @param newUnitId - ID of new unit
   * @param unitRegistry - Registry map containing unit definitions.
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
    return this.quantity.unit.changeUnit(index, newUnitId, unitRegistry);
  }
  /**
   * Change a unit prefix.
   * @param index - Index of the unit to be changed
   * @param newPrefix - New prefix to change to
   * @param unitRegistry - Registry map containing unit definitions.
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
    return this.quantity.unit.changePrefix(index, newPrefix, unitRegistry);
  }

  // --- Getter --- //

  public getQuantity(): Quantity {
    return this.quantity;
  }

  public getUnit(): DerivedUnit {
    return this.quantity.unit;
  }

  // --- synchronize --- //

  /**
   * Synchronize edge data with current configuration.
   * @param context - Current edge properties in configuration.
   */
  public synchronize(context: {
    defaultValue: number;
    unit: DerivedUnit;
    unitRegistry: UnitRegistry;
  }) {
    if (
      this.quantity.unit.getInvalidUnitIds(context.unitRegistry).length !== 0
    ) {
      this.quantity.value = context.defaultValue;
      this.quantity.unit = context.unit.clone();
      return true;
    }
    if (
      !isCompatibleDimension(
        this.quantity.unit,
        context.unit,
        context.unitRegistry,
      )
    ) {
      this.quantity.value = context.defaultValue;
      this.quantity.unit = context.unit.clone();
      return true;
    }
    return false;
  }

  // --- Memento --- //

  public createMemento(): ProjectEdgeMemento {
    return {
      id: this.id,
      source: this.source,
      sourceHandle: this.sourceHandle,
      target: this.target,
      targetHandle: this.targetHandle,
      quantity: QuantityMemento.create(this.quantity),
    };
  }

  public static restore(memento: ProjectEdgeMemento): ProjectEdge {
    return new ProjectEdge(
      memento.id,
      memento.source,
      memento.sourceHandle,
      memento.target,
      memento.targetHandle,
      QuantityMemento.restore(memento.quantity),
    );
  }
}
