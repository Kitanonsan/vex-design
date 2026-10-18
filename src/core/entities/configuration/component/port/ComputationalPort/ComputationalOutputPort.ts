import { Position } from "@/shared/types/position";
import { ExpressionPort } from "./ExpressionPort";
import { ComputationalOutputPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * Represent a computational output port.
 * Acts as a *sender* to transform system parameters with mathematical expressions, and forward to the connected component.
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
      portMode: this.portMode,
      defaultExpressions: Array.from(this.defaultExpressions.entries()),
      conditionalExpressions: this.conditionalExpressions.map(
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
    port.defaultExpressions = new Map(memento.defaultExpressions);
    port.conditionalExpressions = memento.conditionalExpressions.map(
      ([guard, expressionMap]): [string, Map<string, string>] => [
        guard,
        new Map(expressionMap),
      ],
    );
    port.portMode = memento.portMode;
    return port;
  }
}
