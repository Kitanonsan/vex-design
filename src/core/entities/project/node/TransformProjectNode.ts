import { ParameterQuantities } from "@/shared/types/parameter-quantities/ParameterQuantities";
import { ProjectNode } from "./ProjectNode";
import { Coordinate } from "@/shared/types/position";
import { DerivedUnit, isCompatibleDimension } from "../../unit/DerivedUnit";
import { failure, Result, success } from "@/shared/types/result";
import {
  DuplicateNodeParameterError,
  NodeParameterNotFoundError,
} from "@/shared/errors/project-node";
import { UnitRegistry } from "../../unit/UnitRegistry";
import { Prefix } from "@/shared/types/prefix/prefix";
import {
  DerivedUnitIndexOutOfBoundError,
  UnitNotFoundError,
  IncompatibleUnitDimensionError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { TransformProjectNodeMemento } from "../../memento/project-memento/ProjectNodeMemento";
import { QuantityMemento } from "../../memento/configuration-memento/QuantityMemento";

/**
 * A transform node transforms system parameters before sending to connected componnets.
 */
export class TransformProjectNode extends ProjectNode {
  private localQuantities: ParameterQuantities = new Map();
  private constructor(id: string, componentId: string, coordinate: Coordinate) {
    super(id, componentId, coordinate);
  }

  /**
   * Create a transform node.
   * @param id - Node ID.
   * @param componentId - Prototype component ID.
   * @param coordinate - Coordinate in a graph.
   * @param parameters - Initial parameters.
   */
  public static create(
    id: string,
    componentId: string,
    coordinate: Coordinate,
    parameters: [parameterId: string, unit: DerivedUnit][],
  ): TransformProjectNode {
    const node = new TransformProjectNode(id, componentId, coordinate);
    for (const [parameterId, unit] of parameters) {
      node.localQuantities.set(parameterId, { value: 0, unit: unit.clone() });
    }
    return node;
  }

  // --- Local Paramter Operations --- //

  public updateLocalValue(
    parameterId: string,
    value: number,
  ): Result<void, NodeParameterNotFoundError> {
    const quantity = this.localQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = value;
    return success();
  }

  public changeLocalUnit(
    parameterId: string,
    index: number,
    newUnitId: string,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    const quantity = this.localQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changeUnit(index, newUnitId, unitRegistry);
  }

  public changePrefixLocalUnit(
    parameterId: string,
    index: number,
    newPrefix: Prefix,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    const quantity = this.localQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changePrefix(index, newPrefix, unitRegistry);
  }

  private addLocalParameter(
    parameterId: string,
    unit: DerivedUnit,
  ): Result<void, DuplicateNodeParameterError> {
    if (this.localQuantities.has(parameterId)) {
      return failure(new DuplicateNodeParameterError(this.id, parameterId));
    }
    this.localQuantities.set(parameterId, { value: 0, unit: unit.clone() });
    return success();
  }

  private deleteLocalParameter(
    parameterId: string,
  ): Result<void, NodeParameterNotFoundError> {
    if (!this.localQuantities.has(parameterId)) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    this.localQuantities.delete(parameterId);
    return success();
  }

  // Resets parameter to default unit and value from Configuration
  // Called during validation when unit no longer exists or has changed
  private resetLocalParameter(
    parameterId: string,
    unit: DerivedUnit,
  ): Result<void, NodeParameterNotFoundError> {
    const quantity = this.localQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = 0;
    quantity.unit = unit.clone();
    return success();
  }

  public getLocalQuantityEntries(): [
    string,
    { value: number; unit: DerivedUnit },
  ][] {
    return Array.from(this.localQuantities.entries());
  }

  private getLocalParameters(): Set<string> {
    return new Set(this.localQuantities.keys());
  }

  // --- Synchronize Operation --- //

  /**
   * Synchronize node date with current configuration.
   * @param context - Current transform node properties in configuration.
   * @returns
   */
  public synchronize(context: {
    localParameters: [parameterId: string, unit: DerivedUnit][];
    unitRegistry: UnitRegistry;
  }): boolean {
    let hasChanges = false;

    const contextLocalParameterIds = new Set(
      context.localParameters.map(([parameterId, _]) => parameterId),
    );
    const currentParameterIds = this.getLocalParameters();
    const contextParameterMap = new Map(context.localParameters);

    //Remove parameters that no longer exist in Configuration
    const extraParameters = [...currentParameterIds].filter(
      (id) => !contextLocalParameterIds.has(id),
    );
    if (extraParameters.length !== 0) {
      hasChanges = true;
    }
    for (const id of extraParameters) {
      this.deleteLocalParameter(id);
    }
    // Post: sharedQuantities contains only parameters that exist in Configuration

    // Add parameters missing from current Configuration
    const missingParameters = [...contextLocalParameterIds].filter(
      (id) => !currentParameterIds.has(id),
    );
    if (missingParameters.length !== 0) {
      hasChanges = true;
    }
    for (const id of missingParameters) {
      this.addLocalParameter(id, contextParameterMap.get(id)!.clone());
    }
    // Post: sharedQuantities contains exactly the same parameters as Configuration

    // Validate unit existence and dimension compatibility in a single pass
    // If unit no longer exists → reset immediately, skip dimension check
    // If unit exists but dimension incompatible, reset to default
    for (const [parameterId, quantity] of this.localQuantities.entries()) {
      // Check invalid units
      if (quantity.unit.getInvalidUnitIds(context.unitRegistry).length !== 0) {
        quantity.value = 0;
        quantity.unit = contextParameterMap.get(parameterId)!.clone();
        hasChanges = true;
        continue;
      }

      // Check dimension compatibility
      if (
        !isCompatibleDimension(
          quantity.unit,
          contextParameterMap.get(parameterId)!,
          context.unitRegistry,
        )
      ) {
        quantity.value = 0;
        quantity.unit = contextParameterMap.get(parameterId)!.clone();
        hasChanges = true;
      }
    }
    // Post: all units exist in Configuration and are dimensionally compatible

    return hasChanges;
  }

  // --- Memento --- //

  public createMemento(): TransformProjectNodeMemento {
    return {
      type: "Transform",
      id: this.id,
      componentId: this.componentId,
      coordinate: this.coordinate,
      localQuantities: [...this.localQuantities.entries()].map(
        ([paramId, quantity]) => [paramId, QuantityMemento.create(quantity)],
      ),
    };
  }

  public static restore(
    memento: TransformProjectNodeMemento,
  ): TransformProjectNode {
    const node = new TransformProjectNode(
      memento.id,
      memento.componentId,
      memento.coordinate,
    );
    for (const [parameterId, quantity] of memento.localQuantities) {
      node.localQuantities.set(parameterId, QuantityMemento.restore(quantity));
    }
    return node;
  }
}
