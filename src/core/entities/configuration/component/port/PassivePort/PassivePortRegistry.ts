import { failure, Result, success } from "@/shared/types/result";
import { PassivePort } from "./PassivePort";
import {
  DuplicatePortIdError,
  DuplicatePortNameError,
  PortNotFoundError,
} from "@/shared/errors/port";

import { restorePassivePort } from "./RestorePassivePort";
import {
  PassivePortRegistryMemento,
  PassiveInputPortMemento,
  PassiveOutputPortMemento,
} from "@/core/entities/memento/configuration-memento/component-memento/PortMemento";

export class PassivePortRegistry {
  private passivePorts: Map<string, PassivePort> = new Map();

  constructor() {}
  public register(
    port: PassivePort,
  ): Result<void, DuplicatePortIdError | DuplicatePortNameError> {
    if (this.passivePorts.has(port.id)) {
      return failure(new DuplicatePortIdError(port.id));
    }
    if (
      Array.from(this.passivePorts.values()).some((p) => p.name === port.name)
    ) {
      return failure(new DuplicatePortNameError(port.name));
    }
    this.passivePorts.set(port.id, port);
    return success();
  }

  public unregister(portId: string): Result<void, PortNotFoundError> {
    if (!this.passivePorts.has(portId)) {
      return failure(new PortNotFoundError(portId));
    }
    this.passivePorts.delete(portId);
    return success();
  }

  public get(portId: string): PassivePort | undefined {
    return this.passivePorts.get(portId);
  }

  public getPorts(): PassivePort[] {
    return Array.from(this.passivePorts.values());
  }

  // -- Memento -- //

  public createMemento(): PassivePortRegistryMemento {
    return {
      ports: Array.from(this.passivePorts.values()).map((port) =>
        port.createMemento(),
      ) as (PassiveInputPortMemento | PassiveOutputPortMemento)[],
    };
  }

  public static restore(
    memento: PassivePortRegistryMemento,
  ): PassivePortRegistry {
    const registry = new PassivePortRegistry();
    for (const portMemento of memento.ports) {
      const port = restorePassivePort(portMemento);
      registry.register(port as PassivePort);
    }
    return registry;
  }
}
