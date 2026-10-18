import { Position } from "@/shared/types/position";
import { ExpressionPort } from "./ExpressionPort";
import { ComputationalBidirectionalPortMemento } from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

/**
 * Represents a computational bidirectional port.
 * Acts as a *receiver* to obtain system parameters from the connected component, and enables other computational ports to reference these parameter values.
 * Acts as a *sender* to transform system parameters with mathematical expressions, and forward to the connected component.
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
      portMode: this.portMode,
      defaultExpressions: Array.from(this.defaultExpressions.entries()),
      conditionalExpressions: this.conditionalExpressions.map(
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
