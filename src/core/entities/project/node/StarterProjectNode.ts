import { ParameterQuantities } from "@/shared/types/parameter-quantities/ParameterQuantities";
import { ProjectNode } from "./ProjectNode";
import { StarterMode } from "../../configuration/component/StarterComponent";
import { Coordinate } from "@/shared/types/position";
import { DerivedUnit, isCompatibleDimension } from "../../unit/DerivedUnit";
import { failure, Result, success } from "@/shared/types/result";
import {
  DuplicateNodeParameterError,
  DuplicateNodePortError,
  InvalidNodeModeError,
  NodeParameterNotFoundError,
  NodePortNotFoundError,
} from "@/shared/errors/project-node";
import { UnitRegistry } from "../../unit/UnitRegistry";
import {
  DerivedUnitIndexOutOfBoundError,
  UnitNotFoundError,
  IncompatibleUnitDimensionError,
  UnitUnsupportedPrefixError,
} from "@/shared/errors/unit";
import { Prefix } from "@/shared/types/prefix/prefix";
import {
  ProjectNodeMemento,
  StarterProjectNodeMemento,
} from "../../memento/project-memento/ProjectNodeMemento";
import { QuantityMemento } from "../../memento/configuration-memento/QuantityMemento";
import { Quantity } from "../../unit/Quantity";

/**
 * A starter node providing a data for other nodes in computation.
 */
export class StarterProjectNode extends ProjectNode {
  private mode: StarterMode;
  private sharedQuantities: ParameterQuantities = new Map();
  private independentQuantities: Map<string, ParameterQuantities> = new Map();

  private constructor(
    id: string,
    componentId: string,
    coordinate: Coordinate,
    mode: StarterMode,
  ) {
    super(id, componentId, coordinate);
    this.mode = mode;
  }

  /**
   * Create a starter node.
   * @param id - Node ID.
   * @param componentId - Prototype component ID.
   * @param coordinate - Coordinate in a graph.
   * @param parameters - Initial parameters.
   * @param modeDetail - Node mode.
   */
  public static create(
    id: string,
    componentId: string,
    coordinate: Coordinate,
    parameters: [parameterId: string, unit: DerivedUnit][],
    modeDetail: { mode: "Shared" } | { mode: "Independent"; portIds: string[] },
  ): StarterProjectNode {
    const node = new StarterProjectNode(
      id,
      componentId,
      coordinate,
      modeDetail.mode,
    );

    if (modeDetail.mode === "Shared") {
      for (const [parameterId, unit] of parameters) {
        node.sharedQuantities.set(parameterId, {
          value: 0,
          unit: unit.clone(),
        });
      }
    } else {
      for (const portId of modeDetail.portIds) {
        const portQuantities: ParameterQuantities = new Map();
        for (const [parameterId, unit] of parameters) {
          portQuantities.set(parameterId, { value: 0, unit: unit.clone() });
        }
        node.independentQuantities.set(portId, portQuantities);
      }
    }

    return node;
  }

  private changeMode(
    newMode: StarterMode,
    parameters: [parameterId: string, unit: DerivedUnit][],
    portIds?: string[],
  ): boolean {
    if (this.mode !== newMode) {
      this.mode = newMode;

      this.sharedQuantities = new Map();
      this.independentQuantities = new Map();

      if (newMode === "Shared") {
        for (const [parameterId, unit] of parameters) {
          this.sharedQuantities.set(parameterId, {
            value: 0,
            unit: unit.clone(),
          });
        }
      } else {
        for (const portId of portIds ?? []) {
          const portQuantities: ParameterQuantities = new Map();
          for (const [parameterId, unit] of parameters) {
            portQuantities.set(parameterId, { value: 0, unit: unit.clone() });
          }
          this.independentQuantities.set(portId, portQuantities);
        }
      }
      return true;
    }
    return false;
  }

  public getMode(): StarterMode {
    return this.mode;
  }

  // --- Shared Mode Operations --- //

  public updateSharedValue(
    parameterId: string,
    value: number,
  ): Result<void, InvalidNodeModeError | NodeParameterNotFoundError> {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    const quantity = this.sharedQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = value;
    return success();
  }

  public changeSharedUnit(
    parameterId: string,
    index: number,
    newUnitId: string,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    const quantity = this.sharedQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changeUnit(index, newUnitId, unitRegistry);
  }

  public changePrefixSharedUnit(
    parameterId: string,
    index: number,
    newPrefix: Prefix,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | InvalidNodeModeError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    const quantity = this.sharedQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changePrefix(index, newPrefix, unitRegistry);
  }

  private addSharedParameter(
    parameterId: string,
    unit: DerivedUnit,
  ): Result<void, InvalidNodeModeError | DuplicateNodeParameterError> {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    if (this.sharedQuantities.has(parameterId)) {
      return failure(new DuplicateNodeParameterError(this.id, parameterId));
    }
    this.sharedQuantities.set(parameterId, { value: 0, unit: unit.clone() });
    return success();
  }

  private deleteSharedParameter(
    parameterId: string,
  ): Result<void, InvalidNodeModeError | NodeParameterNotFoundError> {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    if (!this.sharedQuantities.has(parameterId)) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    this.sharedQuantities.delete(parameterId);
    return success();
  }

  // Resets parameter to default unit and value from Configuration
  // Called during validation when unit no longer exists or has changed
  private resetSharedParameter(
    parameterId: string,
    unit: DerivedUnit,
  ): Result<void, InvalidNodeModeError | NodeParameterNotFoundError> {
    if (this.mode !== "Shared") {
      return failure(new InvalidNodeModeError(this.id, "Shared", this.mode));
    }
    const quantity = this.sharedQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = 0;
    quantity.unit = unit.clone();
    return success();
  }

  private getSharedParameters(): Set<string> {
    let parameters = this.sharedQuantities.keys();
    return new Set(parameters);
  }

  public getSharedQuantities(): ParameterQuantities {
    return this.sharedQuantities;
  }

  public getSharedQuantityEntries(): [
    string,
    { value: number; unit: DerivedUnit },
  ][] {
    return Array.from(this.sharedQuantities.entries());
  }

  //--- Independent Mode Operations --- //

  public updateIndependentValue(
    portId: string,
    parameterId: string,
    value: number,
  ): Result<
    void,
    InvalidNodeModeError | NodePortNotFoundError | NodeParameterNotFoundError
  > {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    const portQuantities = this.independentQuantities.get(portId);
    if (!portQuantities) {
      return failure(new NodePortNotFoundError(this.id, portId));
    }
    const quantity = portQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = value;
    return success();
  }

  public changeIndependentUnit(
    portId: string,
    parameterId: string,
    index: number,
    newUnitId: string,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | IncompatibleUnitDimensionError
  > {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    const portQuantities = this.independentQuantities.get(portId);
    if (!portQuantities) {
      return failure(new NodePortNotFoundError(this.id, portId));
    }
    const quantity = portQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changeUnit(index, newUnitId, unitRegistry);
  }

  public changePrefixIndependentUnit(
    portId: string,
    parameterId: string,
    index: number,
    newPrefix: Prefix,
    unitRegistry: UnitRegistry,
  ): Result<
    void,
    | InvalidNodeModeError
    | NodePortNotFoundError
    | NodeParameterNotFoundError
    | DerivedUnitIndexOutOfBoundError
    | UnitNotFoundError
    | UnitUnsupportedPrefixError
  > {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    const portQuantities = this.independentQuantities.get(portId);
    if (!portQuantities) {
      return failure(new NodePortNotFoundError(this.id, portId));
    }
    const quantity = portQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    return quantity.unit.changePrefix(index, newPrefix, unitRegistry);
  }

  private addIndependentParameter(
    parameterId: string,
    unit: DerivedUnit,
  ): Result<void, InvalidNodeModeError> {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    for (const portQuantities of this.independentQuantities.values()) {
      portQuantities.set(parameterId, { value: 0, unit: unit.clone() });
    }
    return success();
  }

  private deleteIndependentParameter(
    parameterId: string,
  ): Result<void, InvalidNodeModeError> {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    for (const portQuantities of this.independentQuantities.values()) {
      portQuantities.delete(parameterId);
    }
    return success();
  }

  private addPortToIndependent(
    portId: string,
    parameters: [parameterId: string, unit: DerivedUnit][],
  ): Result<void, InvalidNodeModeError | DuplicateNodePortError> {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    if (this.independentQuantities.has(portId)) {
      return failure(new DuplicateNodePortError(this.id, portId));
    }
    const portQuantities: ParameterQuantities = new Map();
    for (const [parameterId, unit] of parameters) {
      portQuantities.set(parameterId, { value: 0, unit: unit.clone() });
    }
    this.independentQuantities.set(portId, portQuantities);
    return success();
  }

  private deletePortFromIndependent(
    portId: string,
  ): Result<void, InvalidNodeModeError | NodePortNotFoundError> {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    const result = this.independentQuantities.delete(portId);
    if (!result) {
      return failure(new NodePortNotFoundError(this.id, portId));
    }
    return success();
  }

  private resetIndependentParameter(
    portId: string,
    parameterId: string,
    unit: DerivedUnit,
  ): Result<
    void,
    InvalidNodeModeError | NodePortNotFoundError | NodeParameterNotFoundError
  > {
    if (this.mode !== "Independent") {
      return failure(
        new InvalidNodeModeError(this.id, "Independent", this.mode),
      );
    }
    const portQuantities = this.independentQuantities.get(portId);
    if (!portQuantities) {
      return failure(new NodePortNotFoundError(this.id, portId));
    }
    const quantity = portQuantities.get(parameterId);
    if (!quantity) {
      return failure(new NodeParameterNotFoundError(this.id, parameterId));
    }
    quantity.value = 0;
    quantity.unit = unit.clone();
    return success();
  }

  private getIndependentParameters(): Set<string> {
    let parameters = new Set<string>();
    for (const portQuantity of this.independentQuantities.values()) {
      const portParameters = new Set<string>(portQuantity.keys());
      parameters = parameters.union(portParameters);
    }
    return parameters;
  }

  public getIndependentQuantities(): Map<string, ParameterQuantities> {
    return this.independentQuantities;
  }

  public getIndependentQuantityEntries(): [
    string,
    [string, { value: number; unit: DerivedUnit }][],
  ][] {
    return Array.from(this.independentQuantities.entries()).map(
      ([portId, portQuantities]) => [
        portId,
        Array.from(portQuantities.entries()),
      ],
    );
  }

  // --- Synchronize Operation --- //

  /**
   * Synchronize node data with a current configuration.
   * @param context - Current node data in configuration.
   */
  public synchronize(context: {
    mode: "Shared" | "Independent";
    parameters: [parameterId: string, unit: DerivedUnit][];
    portIds?: string[];
    unitRegistry: UnitRegistry;
  }): boolean {
    let hasChanges = false;
    if (this.mode !== context.mode) {
      this.changeMode(context.mode, context.parameters, context.portIds);
      hasChanges = true;
    } else {
      if (this.mode === "Independent") {
        const contextPortIds = new Set(context.portIds);
        const currentPortIds = new Set(this.independentQuantities.keys());
        const contextParameterMap = new Map(context.parameters);

        // Remove ports that no longer exist in Configuration
        const extraPorts = [...currentPortIds].filter(
          (id) => !contextPortIds.has(id),
        );
        if (extraPorts.length !== 0) {
          hasChanges = true;
        }
        for (const portId of extraPorts) {
          this.deletePortFromIndependent(portId);
        }
        // Post: independentQuantities contains only ports that exist in Configuration

        // Add ports missing from current Configuration
        const missingPorts =
          context.portIds?.filter((id) => !currentPortIds.has(id)) ?? [];
        if (missingPorts.length !== 0) {
          hasChanges = true;
        }
        for (const portId of missingPorts) {
          this.addPortToIndependent(portId, context.parameters);
        }
        // Post: independentQuantities contains exactly the same ports as Configuration

        const contextParameterIds = new Set(
          context.parameters.map(([parameterId, _]) => parameterId),
        );
        const currentParameterIds = this.getIndependentParameters();

        //Remove parameters that no longer exist in Configuration
        const extraParameters = [...currentParameterIds].filter(
          (id) => !contextParameterIds.has(id),
        );
        if (extraParameters.length !== 0) {
          hasChanges = true;
        }
        for (const parameterId of extraParameters) {
          this.deleteIndependentParameter(parameterId);
        }
        // Post: independentQuantities contains only parameters that exist in Configuration

        // Add parameters missing from current Configuration
        const missingParameters = [...contextParameterIds].filter(
          (id) => !currentParameterIds.has(id),
        );
        if (missingParameters.length !== 0) {
          hasChanges = true;
        }
        for (const parameterId of missingParameters) {
          this.addIndependentParameter(
            parameterId,
            contextParameterMap.get(parameterId)!,
          );
        }
        // Post: independentQuantities contains exactly the same parameters as Configuration

        // Reset quantities whose units no longer exist in Configuration
        // Replaces with default unit and resets value to 0
        for (const portQuantity of this.independentQuantities.values()) {
          for (const [parameterId, quantity] of portQuantity.entries()) {
            if (
              quantity.unit.getInvalidUnitIds(context.unitRegistry).length !== 0
            ) {
              quantity.value = 0;
              quantity.unit = contextParameterMap.get(parameterId)!.clone();
              hasChanges = true;
            }
          }
        }
        // Post: all units in independentQuantities exist in Configuration

        // Validate dimension compatibility between node unit and Configuration default unit
        // Compatible (e.g. inch/s vs m/s) → keep as is, user may intentionally changed unit
        // Incompatible (e.g. rad/s vs m/s) → reset to default unit and value
        for (const portQuantity of this.independentQuantities.values()) {
          for (const [parameterId, quantity] of portQuantity.entries()) {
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
        }
        // Post: all units in independentQuantities are dimensionally compatible with Configuration
      } else {
        const contextParameterIds = new Set(
          context.parameters.map(([parameterId, _]) => parameterId),
        );
        const currentParameterIds = this.getSharedParameters();
        const contextParameterMap = new Map(context.parameters);

        //Remove parameters that no longer exist in Configuration
        const extraParameters = [...currentParameterIds].filter(
          (id) => !contextParameterIds.has(id),
        );
        if (extraParameters.length !== 0) {
          hasChanges = true;
        }
        for (const id of extraParameters) {
          this.deleteSharedParameter(id);
        }
        // Post: sharedQuantities contains only parameters that exist in Configuration

        // Add parameters missing from current Configuration
        const missingParameters = [...contextParameterIds].filter(
          (id) => !currentParameterIds.has(id),
        );
        if (missingParameters.length !== 0) {
          hasChanges = true;
        }
        for (const id of missingParameters) {
          this.addSharedParameter(id, contextParameterMap.get(id)!);
        }
        // Post: sharedQuantities contains exactly the same parameters as Configuration

        // Validate unit existence and dimension compatibility in a single pass
        // If unit no longer exists → reset immediately, skip dimension check
        // If unit exists but dimension incompatible, reset to default
        for (const [parameterId, quantity] of this.sharedQuantities.entries()) {
          // Check invalid units
          if (
            quantity.unit.getInvalidUnitIds(context.unitRegistry).length !== 0
          ) {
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
      }
    }

    return hasChanges;
  }

  // --- Memento --- //

  public createMemento(): StarterProjectNodeMemento {
    return {
      type: "Starter",
      id: this.id,
      componentId: this.componentId,
      coordinate: this.coordinate,
      mode: this.mode,
      sharedQuantities: [...this.sharedQuantities.entries()].map(
        ([paramId, quantity]) => [paramId, QuantityMemento.create(quantity)],
      ),
      independentQuantities: [...this.independentQuantities.entries()].map(
        ([portId, paramMap]) => [
          portId,
          [...paramMap.entries()].map(([paramId, quantity]) => [
            paramId,
            QuantityMemento.create(quantity),
          ]),
        ],
      ),
    };
  }

  public static restore(
    memento: StarterProjectNodeMemento,
  ): StarterProjectNode {
    const node = new StarterProjectNode(
      memento.id,
      memento.componentId,
      memento.coordinate,
      memento.mode,
    );
    for (const [parameterId, quantity] of memento.sharedQuantities) {
      node.sharedQuantities.set(parameterId, QuantityMemento.restore(quantity));
    }
    for (const [portId, paramArr] of memento.independentQuantities) {
      const portQuantities: ParameterQuantities = new Map();
      for (const [parameterId, quantity] of paramArr) {
        portQuantities.set(parameterId, QuantityMemento.restore(quantity));
      }
      node.independentQuantities.set(portId, portQuantities);
    }
    return node;
  }
}
