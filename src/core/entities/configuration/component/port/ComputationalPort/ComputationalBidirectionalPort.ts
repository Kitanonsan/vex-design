import { Position } from "@/shared/types/position";
import { ExpressionPort } from "./ExpressionPort";
import { ComputationalBidirectionalPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * A port both computing date before sending and being endpoint for receiving data from another port.
 */
export class ComputationalBidirectionalPort extends ExpressionPort {
  public readonly type = "Bidirectional";
  public readonly sourceHandle: string;
  public readonly targetHandle: string;
  public readonly variableName: string;
  constructor(
    id: string,
    name: string,
    position: Position,
    initialParameterIds: string[],
    variableName: string,
  ) {
    super(id, name, position, initialParameterIds);
    this.sourceHandle = `${id}-source`;
    this.targetHandle = `${id}-target`;
    this.variableName = variableName;
  }

  // -- Memento -- //

  public createMemento(): ComputationalBidirectionalPortMemento {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      kind: this.kind,
      position: this.position,
      sourceHandle: this.sourceHandle,
      targetHandle: this.targetHandle,
      variableName: this.variableName,
      requiredPortIds: Array.from(this.requiredPortIds),
      portRequirementMode: this.portRequirementMode,
      defaultExpression: Array.from(this.defaultExpression.entries()),
      conditionalExpression: this.conditionalExpression.map(
        ([guard, expressionMap]): [string, [string, string][]] => [
          guard,
          Array.from(expressionMap.entries()),
        ],
      ),
    } as ComputationalBidirectionalPortMemento;
  }

  public static restore(
    memento: ComputationalBidirectionalPortMemento,
  ): ComputationalBidirectionalPort {
    const port = new ComputationalBidirectionalPort(
      memento.id,
      memento.name,
      memento.position,
      [],
      memento.variableName,
    );
    port.requiredPortIds = new Set(memento.requiredPortIds);
    port.defaultExpression = new Map(memento.defaultExpression);
    port.conditionalExpression = memento.conditionalExpression.map(
      ([guard, expressionMap]): [string, Map<string, string>] => [
        guard,
        new Map(expressionMap),
      ],
    );
    port.portRequirementMode = memento.portRequirementMode;
    return port;
  }
}
