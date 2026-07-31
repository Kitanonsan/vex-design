import { ParameterExpressionMap } from "@/shared/types/parameter-expression-map/ParameterExpressionMap";
import { DimensionRegistry } from "../dimension/DimensionRegistry";
import { DerivedUnit } from "../unit/DerivedUnit";
import { UnitRegistry } from "../unit/UnitRegistry";
import { ComponentRegistry } from "./component/ComponentRegistry";
import { ParameterRegistry } from "./parameter/ParameterRegistry";
import { Dimension } from "../dimension/Dimension";
import { failure, Result, success } from "@/shared/types/result";
import {
  DimensionInUseError,
  DimensionNotFoundError,
  DuplicateDimensionIdError,
  DuplicateDimensionNameError,
  DuplicateDimensionSymbolError,
} from "@/shared/errors/dimension";
import { Unit } from "../unit/Unit";
import {
  DuplicateUnitIdError,
  DuplicateUnitNameError,
  DuplicateUnitSymbolError,
  UnitInUseError,
  UnitNotFoundError,
} from "@/shared/errors/unit";
import { Parameter } from "./parameter/Parameter";
import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";
import {
  ComponentNotFoundError,
  DuplicateComponentIdError,
  DuplicateComponentNameError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import { ComponentFactory } from "./component/ComponentFactory";
import { Component } from "./component/Component";
import { StarterComponent, StarterMode } from "./component/StarterComponent";
import { TerminatorComponent } from "./component/TerminatorComponent";
import { TransformComponent } from "./component/TransformComponent";
import {
  isStarterComponent,
  isTerminatorComponent,
  isTransformComponent,
} from "./component/ComponentGuards";
import { PassiveOutputPort } from "./component/port/PassivePort/PassiveOutputPort";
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
import { PassiveInputPort } from "./component/port/PassivePort/PassiveInputPort";
import { ComputationalPort } from "./component/port/ComputationalPort/ComputationalPort";
import { ConfigurationMemento } from "../memento/configuration-memento/ConfigurationMemento";
import { SelfReferencePortError } from "@/shared/errors/port/SelfReferencePortError";
import { PortInUseError } from "@/shared/errors/port/PortInUseError";
import { ExpressionPort } from "./component/port/ComputationalPort/ExpressionPort";
import { ConfigurationSignature } from "./signature/ConfigurationSignature";

/**
 * A simulation setup.
 * It contains the physical context, such as physical dimensions, units,
 * parameters, edge behavior, and definable behavior components.
 *
 */
export class Configuration {
  private createdDate: Date;
  private lastModifiedDate: Date;
  private description: string = "";

  private dimensionRegistry: DimensionRegistry = new DimensionRegistry();
  private unitRegistry: UnitRegistry = new UnitRegistry();
  private parameterRegistry: ParameterRegistry = new ParameterRegistry();
  private componentRegistry: ComponentRegistry = new ComponentRegistry();

  private edgeVariableName: string = "d";
  private edgeExpressionMode: "Transform" | "Passthrough" = "Transform";
  private edgeDefaultValue: number = 0;
  private edgeUnit: DerivedUnit = DerivedUnit.empty();
  private edgeExpression: ParameterExpressionMap = new Map();

  private isDirty: boolean = false;

  constructor(
    public readonly id: string,
    public readonly owner: string,
    private name: string,
  ) {
    this.createdDate = new Date();
    this.lastModifiedDate = new Date();
  }

  // --- Dimension Operations --- //

  public addDimension(
    dimension: Dimension,
  ): Result<
    void,
    | DuplicateDimensionIdError
    | DuplicateDimensionNameError
    | DuplicateDimensionSymbolError
  > {
    const result = this.dimensionRegistry.register(dimension);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteDimension(
    dimensionId: string,
  ): Result<void, DimensionNotFoundError | DimensionInUseError> {
    const usedByUnits = this.unitRegistry.getUnitsByDimensionId(dimensionId);
    if (usedByUnits.length > 0) {
      return failure(
        new DimensionInUseError(
          dimensionId,
          usedByUnits.map((u) => u.id),
        ),
      );
    }
    return this.dimensionRegistry.unregister(dimensionId);
  }

  public getDimensionRegistry(): DimensionRegistry {
    return this.dimensionRegistry;
  }

  // --------------------------- //

  // --- Unit Operations --- //

  public addUnit(
    unit: Unit,
  ): Result<
    void,
    DuplicateUnitIdError | DuplicateUnitNameError | DuplicateUnitSymbolError
  > {
    const result = this.unitRegistry.register(unit);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteUnit(unitId: string): Result<void, UnitNotFoundError> {
    const usedByParameters =
      this.parameterRegistry.getParametersByUnitId(unitId);
    const usedByComponents =
      this.componentRegistry.getTransformComponentsByUnitId(unitId);
    if (
      usedByParameters.length > 0 ||
      usedByComponents.length > 0 ||
      this.edgeHasUnit(unitId)
    ) {
      return failure(
        new UnitInUseError(
          unitId,
          this.edgeHasUnit(unitId),
          usedByParameters.map((parameter) => parameter.id),
          usedByComponents.map(([component, localParameters]) => {
            return [
              component.id,
              localParameters.map((parameter) => parameter.id),
            ];
          }),
        ),
      );
    }
    const result = this.unitRegistry.unregister(unitId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public getUnitRegistry(): UnitRegistry {
    return this.unitRegistry;
  }

  // --------------------------- //

  // --- Parameter Operations --- //

  public addParameter(
    parameter: Parameter,
  ): Result<
    void,
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    const result = this.parameterRegistry.register(parameter);
    if (result.success) {
      for (const component of this.componentRegistry.getTransformComponents()) {
        for (const port of component.getExpressionPorts()) {
          port.addParameter(parameter.id);
        }
      }

      this.addParametertoEdgeExpression(parameter.id, parameter.variableName);
      this.touch();
    }
    return result;
  }

  public deleteParameter(
    parameterId: string,
  ): Result<void, ParameterNotFoundError> {
    const result = this.parameterRegistry.unregister(parameterId);
    if (result.success) {
      for (const component of this.componentRegistry.getTransformComponents()) {
        for (const port of component.getExpressionPorts()) {
          port.deleteParameter(parameterId);
        }
      }

      this.deleteParameterFromEdgeExpression(parameterId);
      this.touch();
    }
    return result;
  }

  public updateParameterDescription(
    parameterId: string,
    newDescription: string,
  ): Result<void, ParameterNotFoundError> {
    const parameter = this.parameterRegistry.get(parameterId);
    if (!parameter) {
      return failure(new ParameterNotFoundError(parameterId));
    }
    parameter.updateDescription(newDescription);
    this.touch();
    return success();
  }

  public getParameterRegistry(): ParameterRegistry {
    return this.parameterRegistry;
  }

  // --------------------------- //

  // --- Component Operations --- //

  public addComponent(
    componentId: string,
    componentName: string,
    componentType: "Starter" | "Terminator" | "Transform",
  ): Result<void, DuplicateComponentIdError | DuplicateComponentNameError> {
    const result = this.componentRegistry.register(
      ComponentFactory[componentType](componentId, componentName),
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteComponent(
    componentId: string,
  ): Result<void, ComponentNotFoundError> {
    const result = this.componentRegistry.unregister(componentId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public updateDisplayName(
    componentId: string,
    displayName: string,
  ): Result<void, ComponentNotFoundError> {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    component.updateDisplayName(displayName);
    this.touch();
    return success();
  }

  public updateImageSource(
    componentId: string,
    imageSource: string,
  ): Result<void, ComponentNotFoundError> {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    component.updateImageSource(imageSource);
    this.touch();
    return success();
  }

  public updateImagePosition(
    componentId: string,
    position: { x: number; y: number },
  ): Result<void, ComponentNotFoundError> {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    component.updateImagePosition(position);
    this.touch();
    return success();
  }

  public updateImageZoom(
    componentId: string,
    zoom: number,
  ): Result<void, ComponentNotFoundError> {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    component.updateImageZoom(zoom);
    this.touch();
    return success();
  }

  public getComponentRegistry(): ComponentRegistry {
    return this.componentRegistry;
  }

  // --------------------------- //

  // --- Starter Component Operations --- //

  public changeMode(
    componentId: string,
    mode: StarterMode,
  ): Result<void, ComponentNotFoundError | UnsupportedComponentTypeError> {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isStarterComponent(component)) {
      return failure(new UnsupportedComponentTypeError(componentId, "Starter"));
    }
    const result = component.changeMode(mode);
    if (result) {
      this.touch();
    }
    return success();
  }

  public addPassiveOutputPort(
    componentId: string,
    port: PassiveOutputPort,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isStarterComponent(component)) {
      return failure(new UnsupportedComponentTypeError(componentId, "Starter"));
    }
    const result = component.addPort(port);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deletePassiveOutputPort(
    componentId: string,
    portId: string,
  ): Result<
    void,
    ComponentNotFoundError | UnsupportedComponentTypeError | PortNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isStarterComponent(component)) {
      return failure(new UnsupportedComponentTypeError(componentId, "Starter"));
    }
    const result = component.deletePort(portId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  // --------------------------- //

  // --- Terminator Component Operations --- //

  public addPassiveInputPort(
    componentId: string,
    port: PassiveInputPort,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTerminatorComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Terminator"),
      );
    }
    const result = component.addPort(port);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deletePassiveInputPort(
    componentId: string,
    portId: string,
  ): Result<
    void,
    ComponentNotFoundError | UnsupportedComponentTypeError | PortNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTerminatorComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Terminator"),
      );
    }
    const result = component.delete(portId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  // --------------------------- //

  // --- Transform Component Operations --- //
  public addComputationalPort(
    componentId: string,
    port: ComputationalPort,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
    | DuplicatePortVariableNameError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.addComputationalPort(port);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteComputationalPort(
    componentId: string,
    portId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortInUseError
    | PortNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.deleteComputationalPort(portId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public getPortsDependingOn(
    componentId: string,
    portId: string,
  ): Result<
    ExpressionPort[],
    ComponentNotFoundError | UnsupportedComponentTypeError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    return success(component.getPortsDependingOn(portId));
  }

  public addLocalParameter(
    componentId: string,
    localParameter: Parameter,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.addLocalParameter(localParameter);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteLocalParameter(
    componentId: string,
    localParameterId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | ParameterNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.deleteLocalParameter(localParameterId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public updateDefaultExpression(
    componentId: string,
    portId: string,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | ParameterNotFoundError
    | UnsupportedPortTypeError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.updateDefaultExpression(
      portId,
      parameterId,
      expression,
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public addConditionalExpression(
    componentId: string,
    portId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.addConditionalExpression(portId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public updateConditionalGuard(
    componentId: string,
    portId: string,
    index: number,
    statement: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.updateConditionalGuard(portId, index, statement);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public updateConditionalExpression(
    componentId: string,
    portId: string,
    index: number,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
    | ParameterNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.updateConditionalExpression(
      portId,
      index,
      parameterId,
      expression,
    );
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteConditionalExpression(
    componentId: string,
    portId: string,
    index: number,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.deleteConditionalExpression(portId, index);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public addRequiredPortId(
    componentId: string,
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | SelfReferencePortError
    | DuplicateRequiredPortIdError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.addRequiredPortId(portId, requiredPortId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public deleteRequiredPortId(
    componentId: string,
    portId: string,
    requiredPortId: string,
  ): Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | RequiredPortIdNotFoundError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.deleteRequiredPortId(portId, requiredPortId);
    if (result.success) {
      this.touch();
    }
    return result;
  }

  public changePortMode(
    componentId: string,
    portId: string,
    mode: "Trigger" | "All" | "Any",
  ): Result<
    boolean,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
  > {
    const component = this.componentRegistry.get(componentId);
    if (!component) {
      return failure(new ComponentNotFoundError(componentId));
    }
    if (!isTransformComponent(component)) {
      return failure(
        new UnsupportedComponentTypeError(componentId, "Transform"),
      );
    }
    const result = component.changePortMode(portId, mode);
    if (result.success) {
      if (result.value) {
        this.touch();
      }
    }
    return result;
  }

  // --------------------------- //

  // --- Edge Operations --- //

  /**
   * Update the variable name used for edge calculations.
   * @param {string} variableName
   */
  public updateEdgeVariableName(variableName: string): void {
    this.edgeVariableName = variableName;
    this.touch();
  }

  /**
   * Update the unit used for edge calculations.
   * @param {DerivedUnit} derivedUnit
   */
  public updateEdgeUnit(derivedUnit: DerivedUnit): void {
    this.edgeUnit = derivedUnit;
    this.touch();
  }

  public resetEdgeUnit(): void {
    this.edgeUnit = DerivedUnit.empty();
    this.touch();
  }

  public updateEdgeExpression(
    parameterId: string,
    expression: string,
  ): Result<void, ParameterNotFoundError> {
    if (!this.edgeExpression.has(parameterId)) {
      return failure(new ParameterNotFoundError(parameterId));
    }
    this.edgeExpression.set(parameterId, expression);
    this.touch();
    return success();
  }

  public changeEdgeExpressionMode(mode: "Transform" | "Passthrough"): boolean {
    if (this.edgeExpressionMode === mode) return false;
    this.edgeExpressionMode = mode;
    this.touch();
    return true;
  }

  public updateEdgeDefaultValue(value: number): void {
    this.edgeDefaultValue = value;
    this.touch();
  }

  public edgeHasUnit(unitId: string): boolean {
    return this.edgeUnit.hasUnitId(unitId);
  }

  public addParametertoEdgeExpression(
    parameterName: string,
    parameterVariableName: string,
  ) {
    this.edgeExpression.set(parameterName, parameterVariableName);
  }
  public deleteParameterFromEdgeExpression(parameterName: string) {
    this.edgeExpression.delete(parameterName);
  }

  public getEdgeVariableName(): string {
    return this.edgeVariableName;
  }

  public getEdgeUnit(): DerivedUnit {
    return this.edgeUnit;
  }

  public getEdgeExpression(): Map<string, string> {
    return this.edgeExpression;
  }

  public getEdgeExpressionEntries(): {
    parameterId: string;
    expression: string;
  }[] {
    return Array.from(this.edgeExpression.entries()).map((expr) => {
      return { parameterId: expr[0], expression: expr[1] };
    });
  }

  public getEdgeDefaultValue(): number {
    return this.edgeDefaultValue;
  }

  public getEdgeExpressionMode(): string {
    return this.edgeExpressionMode;
  }

  // --------------------------- //

  // --- Getter --- //

  public getName(): string {
    return this.name;
  }

  public getDescription(): string {
    return this.description;
  }

  public getIsDirty(): boolean {
    return this.isDirty;
  }

  // --------------------------- //

  // --- Setter --- //

  public updateName(newName: string): void {
    this.name = newName;
    this.touch();
  }

  public updateDescription(newDescription: string): void {
    this.description = newDescription;
    this.touch();
  }

  // --------------------------- //

  // --- Memento --- //

  public createMemento(): ConfigurationMemento {
    return {
      id: this.id,
      owner: this.owner,
      name: this.name,
      createdDate: this.createdDate.toISOString(),
      lastModifiedDate: this.lastModifiedDate.toISOString(),
      description: this.description,
      dimensionRegistry: this.dimensionRegistry.createMemento(),
      unitRegistry: this.unitRegistry.createMemento(),
      parameterRegistry: this.parameterRegistry.createMemento(),
      componentRegistry: this.componentRegistry.createMemento(),
      edgeVariableName: this.edgeVariableName,
      edgeUnit: this.edgeUnit.createMemento(),
      edgeExpressionMode: this.edgeExpressionMode,
      edgeExpression: Array.from(this.edgeExpression.entries()) as [
        string,
        string,
      ][],
      edgeDefaultValue: this.edgeDefaultValue,
    } as ConfigurationMemento;
  }

  public static restore(memento: ConfigurationMemento): Configuration {
    const configuration = new Configuration(
      memento.id,
      memento.owner,
      memento.name,
    );
    configuration.createdDate = new Date(memento.createdDate);
    configuration.lastModifiedDate = new Date(memento.lastModifiedDate);
    configuration.description = memento.description;
    configuration.dimensionRegistry = DimensionRegistry.restore(
      memento.dimensionRegistry,
    );
    configuration.unitRegistry = UnitRegistry.restore(memento.unitRegistry);
    configuration.parameterRegistry = ParameterRegistry.restore(
      memento.parameterRegistry,
    );
    configuration.componentRegistry = ComponentRegistry.restore(
      memento.componentRegistry,
    );
    configuration.edgeVariableName = memento.edgeVariableName;
    configuration.edgeUnit = DerivedUnit.restore(memento.edgeUnit);
    configuration.edgeExpressionMode = memento.edgeExpressionMode;
    configuration.edgeExpression = new Map(memento.edgeExpression);
    configuration.edgeDefaultValue = memento.edgeDefaultValue;

    return configuration;
  }

  // --------------------------- //

  // --- Helpers --- //

  public clone(id: string, owner: string, name: string): Configuration {
    const clone = new Configuration(id, owner, name);
    clone.description = this.description;
    clone.dimensionRegistry = this.dimensionRegistry.clone();
    clone.unitRegistry = this.unitRegistry.clone();
    clone.parameterRegistry = this.parameterRegistry.clone();
    clone.componentRegistry = this.componentRegistry.clone();
    clone.edgeVariableName = this.edgeVariableName;
    clone.edgeUnit = this.edgeUnit.clone();
    clone.edgeExpressionMode = this.edgeExpressionMode;
    clone.edgeExpression = new Map(this.edgeExpression);
    clone.edgeDefaultValue = this.edgeDefaultValue;
    return clone;
  }

  private touch(): void {
    this.lastModifiedDate = new Date();
    this.isDirty = true;
  }

  public markSaved(): void {
    this.isDirty = false;
  }

  public getSignature(): ConfigurationSignature {
    const signature = {
      id: this.id,
      unitRegistry: this.unitRegistry,
      parameters: this.parameterRegistry
        .getParameters()
        .map((parameter) => [parameter.id, parameter.derivedUnit]),
      edgeDefaultValue: this.getEdgeDefaultValue(),
      edgeUnit: this.getEdgeUnit(),
      components: new Map(
        this.componentRegistry
          .getComponents()
          .map((component) => [component.id, component.getSignature()]),
      ),
    } as ConfigurationSignature;
    return signature;
  }
}
