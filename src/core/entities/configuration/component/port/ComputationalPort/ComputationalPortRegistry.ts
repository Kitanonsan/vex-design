import { failure, Result, success } from "@/shared/types/result";
import {
  DuplicatePortIdError,
  DuplicatePortNameError,
  DuplicatePortVariableNameError,
  PortNotFoundError,
} from "@/shared/errors/port";

import { restoreComputationalPort } from "./RestoreComputationalPort";
import { ComputationalBidirectionalPort } from "./ComputationalBidirectionalPort";
import { hasVariableName, isExpressionPort } from "./ComputationalGuards";
import { ComputationalInputPort } from "./ComputationalInputPort";
import { ComputationalOutputPort } from "./ComputationalOutputPort";
import { ComputationalPort } from "./ComputationalPort";
import { ExpressionPort } from "./ExpressionPort";
import {
  ComputationalBidirectionalPortMemento,
  ComputationalInputPortMemento,
  ComputationalOutputPortMemento,
  ComputationalPortRegistryMemento,
} from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

export class ComputationalPortRegistry {
  private computationalPorts: Map<string, ComputationalPort> = new Map();

  constructor() {}

  public register(
    port: ComputationalPort,
  ): Result<
    void,
    | DuplicatePortIdError
    | DuplicatePortNameError
    | DuplicatePortVariableNameError
  > {
    if (this.computationalPorts.has(port.id)) {
      return failure(new DuplicatePortIdError(port.id));
    }
    if (
      Array.from(this.computationalPorts.values()).some(
        (otherPort) => otherPort.name === port.name,
      )
    ) {
      return failure(new DuplicatePortNameError(port.name));
    }
    if (hasVariableName(port)) {
      for (const existingPort of this.computationalPorts.values()) {
        if (
          hasVariableName(existingPort) &&
          existingPort.variableName === port.variableName
        ) {
          return failure(new DuplicatePortVariableNameError(port.variableName));
        }
      }
    }
    this.computationalPorts.set(port.id, port);
    return success();
  }

  public unregister(portId: string): Result<void, PortNotFoundError> {
    if (!this.computationalPorts.has(portId)) {
      return failure(new PortNotFoundError(portId));
    }
    this.computationalPorts.delete(portId);
    return success();
  }

  public get(portId: string): ComputationalPort | undefined {
    return this.computationalPorts.get(portId);
  }

  public getPorts(): ComputationalPort[] {
    return Array.from(this.computationalPorts.values());
  }

  // -- Additional queries -- //

  public getComputationalInputPorts(): ComputationalInputPort[] {
    return Array.from(this.computationalPorts.values()).filter(
      (port): port is ComputationalInputPort =>
        port instanceof ComputationalInputPort,
    );
  }

  public getComputationalOutputPorts(): ComputationalOutputPort[] {
    return Array.from(this.computationalPorts.values()).filter(
      (port): port is ComputationalOutputPort =>
        port instanceof ComputationalOutputPort,
    );
  }

  public getComputationalBidirectionalPorts(): ComputationalBidirectionalPort[] {
    return Array.from(this.computationalPorts.values()).filter(
      (port): port is ComputationalBidirectionalPort =>
        port instanceof ComputationalBidirectionalPort,
    );
  }

  public getExpressionPorts(): ExpressionPort[] {
    return Array.from(this.computationalPorts.values()).filter(
      (port): port is ExpressionPort => isExpressionPort(port),
    );
  }

  /**
   *
   * Return ports which have a given port ID in their required port collection.
   * @param {string} portId - a given port ID.
   * @return {ExpressionPort}
   */
  public getPortsDependingOn(portId: string): ExpressionPort[] {
    return this.getExpressionPorts().filter((port) =>
      port.hasRequiredPort(portId),
    );
  }

  // -- Memento -- //

  public createMemento(): ComputationalPortRegistryMemento {
    return {
      ports: Array.from(this.computationalPorts.values()).map((port) =>
        port.createMemento(),
      ) as (
        | ComputationalInputPortMemento
        | ComputationalOutputPortMemento
        | ComputationalBidirectionalPortMemento
      )[],
    };
  }

  public static restore(
    memento: ComputationalPortRegistryMemento,
  ): ComputationalPortRegistry {
    const registry = new ComputationalPortRegistry();
    for (const portMemento of memento.ports) {
      const port = restoreComputationalPort(portMemento);
      registry.register(port as ComputationalPort);
    }
    return registry;
  }
}
