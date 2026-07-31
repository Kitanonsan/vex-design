import { Result } from "@/shared/types/result";
import { Component } from "./Component";
import { PassiveOutputPort } from "./port/PassivePort/PassiveOutputPort";
import { PassivePortRegistry } from "./port/PassivePort/PassivePortRegistry";
import {
  DuplicatePortIdError,
  DuplicatePortNameError,
  PortNotFoundError,
} from "@/shared/errors/port";

import { isPassiveOutputPort } from "./port/PassivePort/PassiveGuards";
import { StarterComponentSignature } from "../signature/ConfigurationSignature";
import { StarterComponentMemento } from "../../memento/configuration-memento/component-memento/ComponentMemento";

/**
 * Stater Mode.
 * @description
 * "Shared" : Same source of data for all avaliable ports.
 * @description
 * "Independent": Each ports having their own data source.
 */
export type StarterMode = "Shared" | "Independent";

/**
 * A stater component.
 * This component performing as a source of data.
 * User can define a value of data in this component then connect to another for passing data.
 */
export class StarterComponent extends Component {
  public readonly componentType = "Starter";
  private mode: StarterMode = "Shared";
  private passivePortRegistry: PassivePortRegistry = new PassivePortRegistry();

  public changeMode(mode: StarterMode): boolean {
    if (this.mode === mode) return false;
    this.mode = mode;
    return true;
  }

  /**
   * Return a current port mode.
   */
  public getMode(): StarterMode {
    return this.mode;
  }

  /**
   * Add a passive output port to this component.
   * @param port - a passive output port.
   */
  public addPort(
    port: PassiveOutputPort,
  ): Result<void, DuplicatePortIdError | DuplicatePortNameError> {
    return this.passivePortRegistry.register(port);
  }

  /**
   * Delete a port from this component.
   * @param portId - ID of port to be deleted.
   */
  public deletePort(portId: string): Result<void, PortNotFoundError> {
    return this.passivePortRegistry.unregister(portId);
  }

  public getPort(portId: string): PassiveOutputPort | undefined {
    return this.passivePortRegistry.get(portId) as
      | PassiveOutputPort
      | undefined;
  }

  public getPorts(): PassiveOutputPort[] {
    return this.passivePortRegistry.getPorts() as PassiveOutputPort[];
  }

  // --- Utilities --- //

  public getPortIds(): string[] {
    return this.passivePortRegistry.getPorts().map((port) => port.id);
  }

  public getSourceHandles(): Set<string> {
    const sourceHandles = new Set<string>();
    for (const port of this.passivePortRegistry.getPorts()) {
      if (isPassiveOutputPort(port)) {
        sourceHandles.add(port.sourceHandle);
      }
    }
    return sourceHandles;
  }

  public getTargetHandles(): Set<string> {
    return new Set<string>();
  }

  public getSignature(): StarterComponentSignature {
    const signature = {
      id: this.id,
      mode: this.mode,
      portIds: this.getPortIds(),
      sourceHandles: this.getSourceHandles(),
      targetHandles: this.getTargetHandles(),
    } as StarterComponentSignature;
    return signature;
  }

  // --- Memento --- //

  public createMemento(): StarterComponentMemento {
    return {
      id: this.id,
      name: this.name,
      displayName: this.displayName,
      imageSource: this.imageSource,
      imagePosition: this.imagePosition,
      imageZoom: this.imageZoom,
      componentType: "Starter",
      mode: this.mode,
      passivePortRegistry: this.passivePortRegistry.createMemento(),
    } as StarterComponentMemento;
  }

  public static restore(memento: StarterComponentMemento): StarterComponent {
    const component = new StarterComponent(memento.id, memento.name);
    component.displayName = memento.displayName;
    component.imageSource = memento.imageSource;
    component.imagePosition = memento.imagePosition ?? { x: 50, y: 50 };
    component.imageZoom = memento.imageZoom ?? 1;
    component.mode = memento.mode;
    component.passivePortRegistry = PassivePortRegistry.restore(
      memento.passivePortRegistry,
    );
    return component;
  }
}
