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
 * A port with definable behaviors for data computation, before passing to another component.
 */
export abstract class ExpressionPort extends ComputationalPort {
  public abstract readonly type: "Output" | "Bidirectional";

  /** Required ports for computation in this port.*/
  protected requiredPortIds: Set<PortId> = new Set();
  /** Port computation mode.
   * @example
   * "Trigger": If any port in required ports has data, this port can perform computations. For any left ports, their data will be all zero.
   * "Any": At least one port in required ports must have data avaliable, if not this port will not perform computations. For any left ports, their data will be all zero.
   * "All": All port required ports must have data avaliable, if not this port will not perform computations.
   */
  protected portRequirementMode: "Trigger" | "Any" | "All" = "Trigger";
  /**
   * Default behavior for interacting with data.
   * It is a map between parameter IDs and their transform expressions for computations.
   * @example
   * "54801034-6836-4703-bd92-f35974089830" : sin(port_1.d_x) + cos(port_2.d_y)
   * where "54801034-6836-4703-bd92-f35974089830" is parameter ID,
   * port_1 is variable name of a port in required ports.
   * port_2 is variable name of a port in required ports.
   * d_x is a parameter variable name in current data.
   * d_y is a parameter variable name in current data.
   */
  protected defaultExpression: ParameterExpressionMap = new Map();

  /**
   * Conditional behavior. If current data satisfy the condition, their transform expressions will be executed.
   * If first condition not satisfy, will check another condition in the list inorder.
   * If all condition not satisfy, default expression will be executed instead.
   */
  protected conditionalExpression: [GuardStatement, ParameterExpressionMap][] =
    [];
  constructor(
    id: string,
    name: string,
    position: Position,
    /** Initial parameter IDs to be added to expressions. */
    initialParameterIds: string[],
  ) {
    super(id, name, position);
    initialParameterIds.forEach((parameterId) => {
      this.defaultExpression.set(parameterId, "");
    });
  }

  /**
   * Add a parameter to default and conditional expressions in this port.
   * @param {string} parameterId - ID of parameter to be added.
   */
  public addParameter(
    parameterId: string,
  ): Result<void, DuplicateParameterError> {
    if (this.defaultExpression.has(parameterId)) {
      return failure(new DuplicateParameterError(this.id, parameterId));
    }

    this.defaultExpression.set(parameterId, "");

    this.conditionalExpression.forEach(([_, expressionMap]) => {
      if (!expressionMap.has(parameterId)) {
        expressionMap.set(parameterId, "");
      }
    });

    return success();
  }

  /**
   * Delete a parameter from default and conditional expressions in this port.
   * @param {string} parameterId - ID of parameter to be deleted.
   */
  public deleteParameter(
    parameterId: string,
  ): Result<void, PortParameterNotFoundError> {
    if (!this.defaultExpression.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    this.defaultExpression.delete(parameterId);
    if (this.defaultExpression.size === 0) {
      this.conditionalExpression = [];
    } else {
      this.conditionalExpression.forEach(([_, expressionMap]) => {
        expressionMap.delete(parameterId);
      });
    }

    return success();
  }

  /**
   * Update a default expression of a parameter.
   * @param {string} parameterId - ID of parameter to be updated its expression.
   * @param {string} expression - A new expression.
   */
  public updateDefaultExpression(
    parameterId: string,
    expression: string,
  ): Result<void, PortParameterNotFoundError> {
    if (!this.defaultExpression.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    this.defaultExpression.set(parameterId, expression);
    return success();
  }

  /**
   * Add a conditional expression to this port.
   */
  public addConditionalExpression(): void {
    if (this.defaultExpression.size === 0) {
      return;
    }
    const newExpressionMap: ParameterExpressionMap = new Map();

    this.defaultExpression.forEach((_, parameterId) => {
      newExpressionMap.set(parameterId, "");
    });

    this.conditionalExpression.push(["", newExpressionMap]);
  }

  /**
   * Update a guard statement of a specific conditional expression.
   * @param {number} index - Index of conditional expression to be updated.
   * @param {string} statement - A new condtion statement.
   */
  public updateConditionalGuard(
    index: number,
    statement: string,
  ): Result<void, ConditionalExpressionIndexOutOfBoundsError> {
    if (index < 0 || index >= this.conditionalExpression.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    this.conditionalExpression[index][0] = statement;
    return success();
  }

  /**
   * Update a conditional expression of a parameter.
   * @param {number} index - Index of conditional expression to be updated.
   * @param {string} parameterId - ID of parameter to be updated its expression.
   * @param {string} expression - A new expression.
   */
  public updateConditionalExpression(
    index: number,
    parameterId: string,
    expression: string,
  ): Result<
    void,
    ConditionalExpressionIndexOutOfBoundsError | PortParameterNotFoundError
  > {
    if (index < 0 || index >= this.conditionalExpression.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    const [_, expressionMap] = this.conditionalExpression[index];

    if (!expressionMap.has(parameterId)) {
      return failure(new PortParameterNotFoundError(this.id, parameterId));
    }

    expressionMap.set(parameterId, expression);
    return success();
  }

  /**
   * Delete a conditional expression.
   * @param {number} index - Index of a conditional expression to be deleted.
   */
  public deleteConditionalExpression(
    index: number,
  ): Result<void, ConditionalExpressionIndexOutOfBoundsError> {
    if (index < 0 || index >= this.conditionalExpression.length) {
      return failure(
        new ConditionalExpressionIndexOutOfBoundsError(this.id, index),
      );
    }

    this.conditionalExpression.splice(index, 1);
    return success();
  }

  /**
   * A port ID of another port that required for computations in this port.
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
   * Delete a port from required ports.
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
   * Change a requirement mode of this port.
   * @param {("Trigger" | "All" | "Any")} mode
   */
  public changeRequirementMode(mode: "Trigger" | "All" | "Any"): boolean {
    if (this.portRequirementMode === mode) return false;
    this.portRequirementMode = mode;
    return true;
  }

  // -- Utilities -- //

  public hasRequiredPort(portId: string): boolean {
    return this.requiredPortIds.has(portId);
  }

  public getPortRequirementMode(): "Trigger" | "Any" | "All" {
    return this.portRequirementMode;
  }

  public getRequiredPortIds(): string[] {
    return Array.from(this.requiredPortIds);
  }

  public getDefaultExpression(): [ParameterName, ParameterExpression][] {
    return Array.from(this.defaultExpression.entries());
  }

  public getConditionalExpression(): [
    GuardStatement,
    [ParameterName, ParameterExpression][],
  ][] {
    return this.conditionalExpression.map(([guard, expressionMap]) => [
      guard,
      Array.from(expressionMap.entries()),
    ]);
  }
}
