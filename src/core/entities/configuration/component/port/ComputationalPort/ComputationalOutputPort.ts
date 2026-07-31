import { Position } from "@/shared/types/position";
import { ExpressionPort } from "./ExpressionPort";
import { ComputationalOutputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * A port computing data, before sending to another component.
 */
export class ComputationalOutputPort extends ExpressionPort {
  public readonly type = "Output";
  public readonly sourceHandle: string;
  constructor(
    id: string,
    name: string,
    position: Position,
    initialParameterIds: string[],
  ) {
    super(id, name, position, initialParameterIds);
    this.sourceHandle = `${id}-source`;
  }

  // -- Memento -- //

  public createMemento(): ComputationalOutputPortMemento {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      kind: this.kind,
      position: this.position,
      sourceHandle: this.sourceHandle,
      requiredPortIds: Array.from(this.requiredPortIds),
      portRequirementMode: this.portRequirementMode,
      defaultExpression: Array.from(this.defaultExpression.entries()),
      conditionalExpression: this.conditionalExpression.map(
        ([guard, expressionMap]): [string, [string, string][]] => [
          guard,
          Array.from(expressionMap.entries()),
        ],
      ),
    } as ComputationalOutputPortMemento;
  }

  public static restore(
    memento: ComputationalOutputPortMemento,
  ): ComputationalOutputPort {
    const port = new ComputationalOutputPort(
      memento.id,
      memento.name,
      memento.position,
      [],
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
