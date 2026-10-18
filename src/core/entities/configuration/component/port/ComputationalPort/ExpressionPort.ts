import { ParameterExpressionMap } from "@/shared/types/parameter-expression-map/ParameterExpressionMap";
import { ComputationalPort } from "./ComputationalPort";
import { Position } from "@/shared/types/position";
import { failure, Result, success } from "@/shared/types/result";
import {
  ConditionalExpressionIndexOutOfBoundsError,
  DuplicateParameterError,
  DuplicateRequiredPortIdError,
  PortParameterNotFoundError,
  RequiredPortIdNotFoundError,
} from "@/shared/errors/port";
import { SelfReferencePortError } from "@/shared/errors/port/SelfReferencePortError";

type PortId = string;
type GuardStatement = string;
type ParameterName = string;
type ParameterExpression = string;

/**
 * Represents a computational port with mathematical expressions transforming system parameter before forwards values to the connected component.
 */
export abstract class ExpressionPort extends ComputationalPort {
  public abstract readonly type: "Output" | "Bidirectional";

  constructor(
    id: string,
    name: string,
    position: Position,
    // Initial parameter IDs to be added to expressions.
    initialParameterIds: string[],
  ) {
    super(id, name, position);
    initialParameterIds.forEach((parameterId) => {
      this.defaultExpressions.set(parameterId, "");
    });
  }

  /**
   * Collection of port IDs for referencing system parameters when computes output system parameter values.
   */
  protected requiredPortIds: Set<PortId> = new Set();
  /**
   * Mode defines when the expression port computes output system parameters.
   * *"Trigger"*: If any port in the required port collection receives system parameters, otherwise the port sends system parameters with all zero values to the connected component.
   * *"Any"*: At least one port in the required port collection must receive system parameters, otherwise an error occurs during computation process.
   * *"All"*: All ports in the required port collection must receive data, otherwise an error occurs during computation process.
   */
  protected portMode: "Trigger" | "Any" | "All" = "Trigger";
  /**
   * Default mathematical expressions define the transformation of system parameters.
   * @example
   * {"54801034-6836-4703-bd92-f35974089830" : sin(port_1.d_x) + cos(port_2.d_y), ... }
   */
  protected defaultExpressions: ParameterExpressionMap = new Map();

  /**
   * Conditional mathematical expressions define the transformation of system parameters.
   * Conditions are checked in order, if the condition is satisfied, corresponded transforming mathematical expressions are applied with system parameters.
   * If no conditions are satisfied, port will fall back to *defaultExpressions*.
   * @example
   * [["sin(port_1.d_x) === 0.2", {"54801034-6836-4703-bd92-f35974089830" : sin(port_1.d_x) + cos(port_2.d_y), ... }], ...]
   */
  protected conditionalExpressions: [GuardStatement, ParameterExpressionMap][] =
    [];

  /**
   * Add a new parameter to default and conditional expressions.
   * @param {string} parameterId - ID of the parameter to be added.
   */
  public addParameter(
    parameterId: string,
  ): Result<void, DuplicateParameterError> {
    if (this.defaultExpressions.has(parameterId)) {
      return failure(new DuplicateParameterError(this.id, parameterId));
    }

    this.defaultExpressions.set(parameterId, "");

    this.conditionalExpressions.forEach(([_, expressionMap]) => {
      if (!expressionMap.has(parameterId)) {
        expressionMap.set(parameterId, "");
      }
    });

    return success();
  }

  /**
   * Delete a parameter from default and conditional expressions.
   * @param {string} parameterId - ID of the parameter to be deleted.
   */
  public deleteParameter(
    parameterId: string,
  ): Result<void, PortParameterNotFoundError> {
    if (!this.defaultExpressions.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    this.defaultExpressions.delete(parameterId);
    if (this.defaultExpressions.size === 0) {
      this.conditionalExpressions = [];
    } else {
      this.conditionalExpressions.forEach(([_, expressionMap]) => {
        expressionMap.delete(parameterId);
      });
    }

    return success();
  }

  /**
   * Update a default expression of the given parameter.
   * @param {string} parameterId - ID of the parameter to be updated.
   * @param {string} expression - New mathematical expression.
   */
  public updateDefaultExpression(
    parameterId: string,
    expression: string,
  ): Result<void, PortParameterNotFoundError> {
    if (!this.defaultExpressions.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    this.defaultExpressions.set(parameterId, expression);
    return success();
  }

  /**
   * Append a new conditional expression.
   */
  public addConditionalExpression(): void {
    if (this.defaultExpressions.size === 0) {
      return;
    }
    const newExpressionMap: ParameterExpressionMap = new Map();

    this.defaultExpressions.forEach((_, parameterId) => {
      newExpressionMap.set(parameterId, "");
    });

    this.conditionalExpressions.push(["", newExpressionMap]);
  }

  /**
   * Update a guard statement of a specific conditional expression.
   * @param {number} index - Index of conditional expression to be updated.
   * @param {string} statement - New guard statement.
   */
  public updateConditionalGuard(
    index: number,
    statement: string,
  ): Result<void, ConditionalExpressionIndexOutOfBoundsError> {
    if (index < 0 || index >= this.conditionalExpressions.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    this.conditionalExpressions[index][0] = statement;
    return success();
  }

  /**
   * Update a conditional expression of the given parameter.
   * @param {number} index - Index of conditional expression to be updated.
   * @param {string} parameterId - ID of the parameter to be updated.
   * @param {string} expression -  New mathematical expression.
   */
  public updateConditionalExpression(
    index: number,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    ConditionalExpressionIndexOutOfBoundsError | PortParameterNotFoundError
  > {
    if (index < 0 || index >= this.conditionalExpressions.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    const [_, expressionMap] = this.conditionalExpressions[index];

    if (!expressionMap.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    expressionMap.set(parameterId, expression);
    return success();
  }

  /**
   * Delete a conditional expression.
   * @param {number} index - Index of the conditional expression to be deleted.
   */
  public deleteConditionalExpression(
    index: number,
  ): Result<void, ConditionalExpressionIndexOutOfBoundsError> {
    if (index < 0 || index >= this.conditionalExpressions.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    this.conditionalExpressions.splice(index, 1);
    return success();
  }

  /**
   * Add a port ID to the required port collection.
   * @param {string} portId - Port ID to be added.
   */
  public addRequiredPortId(
    portId: string,
  ): Result<void, SelfReferencePortError | DuplicateRequiredPortIdError> {
    if (portId === this.id) {
      return failure(new SelfReferencePortError(this.id));
    }
    if (this.requiredPortIds.has(portId)) {
      return failure(new DuplicateRequiredPortIdError(portId));
    }
    this.requiredPortIds.add(portId);
    return success();
  }

  /**
   * Delete a port ID from the required port collection.
   * @param {string} portId - Port ID to be deleted.
   */
  public deleteRequiredPortId(
    portId: string,
  ): Result<void, RequiredPortIdNotFoundError> {
    if (!this.requiredPortIds.has(portId)) {
      return failure(new RequiredPortIdNotFoundError(portId));
    }
    this.requiredPortIds.delete(portId);
    return success();
  }

  /**
   * Change port mode.
   * @param {("Trigger" | "All" | "Any")} mode - New mode to change to.
   */
  public changeRequirementMode(mode: "Trigger" | "All" | "Any"): boolean {
    if (this.portMode === mode) return false;
    this.portMode = mode;
    return true;
  }

  // -- Utilities -- //

  public hasRequiredPort(portId: string): boolean {
    return this.requiredPortIds.has(portId);
  }

  public getPortRequirementMode(): "Trigger" | "Any" | "All" {
    return this.portMode;
  }

  public getRequiredPortIds(): string[] {
    return Array.from(this.requiredPortIds);
  }

  public getDefaultExpression(): [ParameterName, ParameterExpression][] {
    return Array.from(this.defaultExpressions.entries());
  }

  public getConditionalExpression(): [
    GuardStatement,
    [ParameterName, ParameterExpression][],
  ][] {
    return this.conditionalExpressions.map(([guard, expressionMap]) => [
      guard,
      Array.from(expressionMap.entries()),
    ]);
  }
}
