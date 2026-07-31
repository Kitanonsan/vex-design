import { Result } from "@/shared/types/result";
import { Component } from "./Component";
import { PassiveInputPort } from "./port/PassivePort/PassiveInputPort";
import { PassivePortRegistry } from "./port/PassivePort/PassivePortRegistry";
import {
  DuplicatePortIdError,
  DuplicatePortNameError,
  PortNotFoundError,
} from "@/shared/errors/port";

import { isPassiveInputPort } from "./port/PassivePort/PassiveGuards";
import { TerminatorComponentSignature } from "../signature/ConfigurationSignature";
import { TerminatorComponentMemento } from "../../memento/configuration-memento/component-memento/ComponentMemento";

/**
 * A terminator component.
 * This component performing as the endpoint in the graph.
 */
export class TerminatorComponent extends Component {
  public readonly componentType = "Terminator";
  private passivePortRegistry: PassivePortRegistry = new PassivePortRegistry();

  /**
   * Add a passive input port.
   * @param port - new passive port input.
   */
  public addPort(
    port: PassiveInputPort,
  ): Result<void, DuplicatePortIdError | DuplicatePortNameError> {
    return this.passivePortRegistry.register(port);
  }

  /**
   * Delete a port.
   * @param portId - Port ID to be deleted.
   */
  public delete(portId: string): Result<void, PortNotFoundError> {
    return this.passivePortRegistry.unregister(portId);
  }

  public getPort(portId: string): PassiveInputPort | undefined {
    return this.passivePortRegistry.get(portId) as PassiveInputPort | undefined;
  }

  public getPorts(): PassiveInputPort[] {
    return this.passivePortRegistry.getPorts() as PassiveInputPort[];
  }

  // --- Utilities ---//

  public getSourceHandles(): Set<string> {
    return new Set();
  }

  public getTargetHandles(): Set<string> {
    const targetHandles = new Set<string>();
    for (const port of this.passivePortRegistry.getPorts()) {
      if (isPassiveInputPort(port)) {
        targetHandles.add(port.targetHandle);
      }
    }
    return targetHandles;
  }

  public getSignature(): TerminatorComponentSignature {
    const signature = {
      id: this.id,
      sourceHandles: this.getSourceHandles(),
      targetHandles: this.getTargetHandles(),
    } as TerminatorComponentSignature;
    return signature;
  }

  // --- Memento --- //

  public createMemento(): TerminatorComponentMemento {
    return {
      id: this.id,
      name: this.name,
      displayName: this.displayName,
      componentType: "Terminator",
      imageSource: this.imageSource,
      imagePosition: this.imagePosition,
      imageZoom: this.imageZoom,
      passivePortRegistry: this.passivePortRegistry.createMemento(),
    } as TerminatorComponentMemento;
  }

  public static restore(
    memento: TerminatorComponentMemento,
  ): TerminatorComponent {
    const component = new TerminatorComponent(memento.id, memento.name);
    component.displayName = memento.displayName;
    component.imageSource = memento.imageSource;
    component.imagePosition = memento.imagePosition ?? { x: 50, y: 50 };
    component.imageZoom = memento.imageZoom ?? 1;
    component.passivePortRegistry = PassivePortRegistry.restore(
      memento.passivePortRegistry,
    );
    return component;
  }
}
