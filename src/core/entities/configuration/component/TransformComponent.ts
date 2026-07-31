import { failure, Result, success } from "@/shared/types/result";
import { ParameterRegistry } from "../parameter/ParameterRegistry";
import { Component } from "./Component";
import { ComputationalPort } from "./port/ComputationalPort/ComputationalPort";
import { ComputationalPortRegistry } from "./port/ComputationalPort/ComputationalPortRegistry";
import {
  ConditionalExpressionIndexOutOfBoundsError,
  DuplicatePortIdError,
  DuplicatePortNameError,
  DuplicatePortVariableNameError,
  DuplicateRequiredPortIdError,
  PortNotFoundError,
  RequiredPortIdNotFoundError,
  UnsupportedPortTypeError,
} from "@/shared/errors/port";
import { Parameter } from "../parameter/Parameter";
import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";
import {
  isComputationalBidirectionalPort,
  isComputationalInputPort,
  isComputationalOutputPort,
  isExpressionPort,
} from "./port/ComputationalPort/ComputationalGuards";
import { PassivePort } from "./port/PassivePort/PassivePort";
import { ExpressionPort } from "./port/ComputationalPort/ExpressionPort";
import { ComputationalInputPort } from "./port/ComputationalPort/ComputationalInputPort";
import { ComputationalOutputPort } from "./port/ComputationalPort/ComputationalOutputPort";
import { ComputationalBidirectionalPort } from "./port/ComputationalPort/ComputationalBidirectionalPort";

import { SelfReferencePortError } from "@/shared/errors/port/SelfReferencePortError";
import { PortInUseError } from "@/shared/errors/port/PortInUseError";
import { DerivedUnit } from "../../unit/DerivedUnit";
import { TransformComponentSignature } from "../signature/ConfigurationSignature";
import { TransformComponentMemento } from "../../memento/configuration-memento/component-memento/ComponentMemento";

/**
 * A transform component.
 * This component have custom expression in each port to transform data before passing to another.
 */
export class TransformComponent extends Component {
  public readonly componentType = "Transform";
  /** Local parameter in this conponent.
   * User can define a new parameter that can be used only in this component.
   * @example
   * Component "Lens", user can define "f" (focal length) to be used in expressions of this componenter
   */
  private localParameterRegistry: ParameterRegistry = new ParameterRegistry();
  private computationalPortRegistry: ComputationalPortRegistry =
    new ComputationalPortRegistry();

  constructor(id: string, name: string) {
    super(id, name);
  }

  /**
   * Add a new computation port to this component.
   * @param port - a new port to be added.
   */
  public addComputationalPort(
    port: ComputationalPort,
  ): Result<
    void,
    | DuplicatePortIdError
    | DuplicatePortNameError
    | DuplicatePortVariableNameError
  > {
    return this.computationalPortRegistry.register(port);
  }

  /**
   * Delete a port from this component.
   * @param portId - ID of port to be deleted.
   */
  public deleteComputationalPort(
    portId: string,
  ): Result<void, PortInUseError | PortNotFoundError> {
    const usedByPorts =
      this.computationalPortRegistry.getPortsDependingOn(portId);

    if (usedByPorts.length > 0) {
      return failure(
        new PortInUseError(
          portId,
          usedByPorts.map((port) => port.id),
        ),
      );
    }

    return this.computationalPortRegistry.unregister(portId);
  }
  /**
   * Add a new local parameter to this component.
   * @param parameter - A new parameter.
   */
  public addLocalParameter(
    parameter: Parameter,
  ): Result<
    void,
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    return this.localParameterRegistry.register(parameter);
  }

  /**
   * Delete a local parameter
   * @param parameterId - ID of parameter to be deleted.
   */
  public deleteLocalParameter(
    parameterId: string,
  ): Result<void, ParameterNotFoundError> {
    return this.localParameterRegistry.unregister(parameterId);
  }

  /**
   * Update a default expression of given port.
   * @param portId - Updated port ID.
   * @param parameterId - A parameter to be updated.
   * @param expression - A new expression.
   */
  public updateDefaultExpression(
    portId: string,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    PortNotFoundError | UnsupportedPortTypeError | ParameterNotFoundError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return port.updateDefaultExpression(parameterId, expression);
  }

  /**
   * Add a new conditional expression to a given port.
   * @param portId - Port ID to be added.
   */
  public addConditionalExpression(
    portId: string,
  ): Result<void, PortNotFoundError | UnsupportedPortTypeError> {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    port.addConditionalExpression();
    return success();
  }

  /**
   * Update a conditional guard of a given port.
   * @param portId - Port ID to be updated.
   * @param index - Index of condition.
   * @param statement - a new guard statement.
   */
  public updateConditionalGuard(
    portId: string,
    index: number,
    statement: string,
  ): Result<
    void,
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return port.updateConditionalGuard(index, statement);
  }

  /**
   * Update a conditinal expression of a given port.
   * @param portId - Port ID to be updated.
   * @param index - Index of condition.
   * @param parameterId - Parameter ID to be updated.
   * @param expression - A new expression.
   */
  public updateConditionalExpression(
    portId: string,
    index: number,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ParameterNotFoundError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return port.updateConditionalExpression(index, parameterId, expression);
  }

  /**
   * Delete a conditional expression of given port.
   * @param portId - Port ID to be updated.
   * @param index - Index of condition.
   */
  public deleteConditionalExpression(
    portId: string,
    index: number,
  ): Result<
    void,
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return port.deleteConditionalExpression(index);
  }

  /**
   * Add a port ID to a required set of specific port.
   * @param portId - Port ID where a new required port ID will be added to its requirement set.
   * @param requiredPortId - Required port ID.
   */
  public addRequiredPortId(
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    | PortNotFoundError
    | UnsupportedPortTypeError
    | SelfReferencePortError
    | DuplicateRequiredPortIdError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    const requiredPort = this.computationalPortRegistry.get(requiredPortId);
    if (!requiredPort) {
      return failure(new PortNotFoundError(requiredPortId));
    }
    if (isComputationalOutputPort(requiredPort)) {
      return failure(
        new UnsupportedPortTypeError(
          requiredPortId,
          "ComputationalInput or ComputationalBidirectionalPort",
        ),
      );
    }
    return port.addRequiredPortId(requiredPortId);
  }

  /**
   * Delete a port ID from requirement set of specific port.
   * @param portId - Port ID having a requirement set.
   * @param requiredPortId - A Port ID to be deleted.
   */
  public deleteRequiredPortId(
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    PortNotFoundError | UnsupportedPortTypeError | RequiredPortIdNotFoundError
  > {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return port.deleteRequiredPortId(requiredPortId);
  }

  /**
   * Change a port mode.
   * @param portId - Port ID to be changed mode.
   * @param mode - New mode.
   */
  public changePortMode(
    portId: string,
    mode: "Trigger" | "All" | "Any",
  ): Result<boolean, PortNotFoundError | UnsupportedPortTypeError> {
    const port = this.computationalPortRegistry.get(portId);
    if (!port) {
      return failure(new PortNotFoundError(portId));
    }
    if (!isExpressionPort(port)) {
      return failure(new UnsupportedPortTypeError(port.id, "Expression"));
    }
    return success(port.changeRequirementMode(mode));
  }

  // --- Utilities --- //

  //--- Getter --- //
  public getLocalParameter(parameterId: string): Parameter | undefined {
    return this.localParameterRegistry.get(parameterId);
  }

  public getLocalParameters(): Parameter[] {
    return this.localParameterRegistry.getParameters();
  }

  public getLocalParameterUnits(): [string, DerivedUnit][] {
    return this.localParameterRegistry.getParameters().map((parameter) => {
      return [parameter.id, parameter.derivedUnit];
    });
  }

  public getPort(portId: string): ComputationalPort | undefined {
    return this.computationalPortRegistry.get(portId) as
      | ComputationalPort
      | undefined;
  }

  public getPorts(): (PassivePort | ComputationalPort)[] {
    return this.computationalPortRegistry.getPorts();
  }

  public getComputationalPort(portId: string): ComputationalPort | undefined {
    return this.computationalPortRegistry.get(portId);
  }

  public getComputationalPorts(): ComputationalPort[] {
    return this.computationalPortRegistry.getPorts();
  }

  public getExpressionPorts(): ExpressionPort[] {
    return this.computationalPortRegistry.getExpressionPorts();
  }

  public getComputationalInputPorts(): ComputationalInputPort[] {
    return this.computationalPortRegistry.getComputationalInputPorts();
  }

  public getComputationalOutputPorts(): ComputationalOutputPort[] {
    return this.computationalPortRegistry.getComputationalOutputPorts();
  }

  public getComputationalBidirectionalPorts(): ComputationalBidirectionalPort[] {
    return this.computationalPortRegistry.getComputationalBidirectionalPorts();
  }

  public getSourceHandles(): Set<string> {
    const sourceHandles = new Set<string>();
    for (const port of this.computationalPortRegistry.getPorts()) {
      if (
        isComputationalOutputPort(port) ||
        isComputationalBidirectionalPort(port)
      ) {
        sourceHandles.add(port.sourceHandle);
      }
    }
    return sourceHandles;
  }

  public getTargetHandles(): Set<string> {
    const targetHandles = new Set<string>();
    for (const port of this.computationalPortRegistry.getPorts()) {
      if (
        isComputationalInputPort(port) ||
        isComputationalBidirectionalPort(port)
      ) {
        targetHandles.add(port.targetHandle);
      }
    }
    return targetHandles;
  }

  public getSignature(): TransformComponentSignature {
    const signature = {
      id: this.id,
      localParameters: this.localParameterRegistry
        .getParameters()
        .map((parameter) => [parameter.id, parameter.derivedUnit]),
      sourceHandles: this.getSourceHandles(),
      targetHandles: this.getTargetHandles(),
    } as TransformComponentSignature;
    return signature;
  }
  //--- Helper function ---//

  public hasUnit(unitId: string): boolean {
    return this.localParameterRegistry
      .getParameters()
      .some((parameter) => parameter.hasUnitId(unitId));
  }

  public getLocalParametersByUnitId(unitId: string): Parameter[] {
    const parameters: Parameter[] = [];
    for (const parameter of this.localParameterRegistry.getParameters()) {
      if (parameter.hasUnitId(unitId)) {
        parameters.push(parameter);
      }
    }
    return parameters;
  }

  public deleteLocalParameterByUnit(unitId: string): void {
    const parametersToDelete =
      this.localParameterRegistry.getParameterIdsByUnitId(unitId);
    for (const parameterId of parametersToDelete) {
      this.deleteLocalParameter(parameterId);
    }
  }

  /**
   * Return ports which having a given port ID in their requirement sets.
   * @param portId - a given port ID.
   */
  public getPortsDependingOn(portId: string): ExpressionPort[] {
    return this.computationalPortRegistry.getPortsDependingOn(portId);
  }

  //

  //--- Memento ---//
  public createMemento(): TransformComponentMemento {
    return {
      id: this.id,
      name: this.name,
      displayName: this.displayName,
      componentType: "Transform",
      imageSource: this.imageSource,
      imagePosition: this.imagePosition,
      imageZoom: this.imageZoom,
      localParameterRegistry: this.localParameterRegistry.createMemento(),
      computationalPortRegistry: this.computationalPortRegistry.createMemento(),
    } as TransformComponentMemento;
  }

  public static restore(
    memento: TransformComponentMemento,
  ): TransformComponent {
    const component = new TransformComponent(memento.id, memento.name);
    component.displayName = memento.displayName;
    component.imageSource = memento.imageSource;
    component.imagePosition = memento.imagePosition ?? { x: 50, y: 50 };
    component.imageZoom = memento.imageZoom ?? 1;
    component.localParameterRegistry = ParameterRegistry.restore(
      memento.localParameterRegistry,
    );
    component.computationalPortRegistry = ComputationalPortRegistry.restore(
      memento.computationalPortRegistry,
    );
    return component;
  }
}
