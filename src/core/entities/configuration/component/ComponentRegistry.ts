import { failure, Result, success } from "@/shared/types/result";
import { Component } from "./Component";
import {
  ComponentNotFoundError,
  DuplicateComponentIdError,
  DuplicateComponentNameError,
} from "@/shared/errors/component";
import { StarterComponent } from "./StarterComponent";
import { TerminatorComponent } from "./TerminatorComponent";
import { restoreComponent } from "./RestoreComponent";
import { TransformComponent } from "./TransformComponent";

import { Parameter } from "../parameter/Parameter";
import {
  ComponentRegistryMemento,
  StarterComponentMemento,
  TerminatorComponentMemento,
  TransformComponentMemento,
} from "../../memento/configuration-memento/component-memento/ComponentMemento";

export class ComponentRegistry {
  private components: Map<string, Component> = new Map();

  constructor() {}

  public register(
    component: Component,
  ): Result<void, DuplicateComponentIdError | DuplicateComponentNameError> {
    if (this.components.has(component.id)) {
      return failure(new DuplicateComponentIdError(component.id));
    }
    if (
      this.components.values().some((other) => other.name === component.name)
    ) {
      return failure(new DuplicateComponentNameError(component.name));
    }
    this.components.set(component.id, component);
    return success();
  }

  public unregister(componentId: string): Result<void, ComponentNotFoundError> {
    if (!this.components.has(componentId)) {
      return failure(new ComponentNotFoundError(componentId));
    }
    this.components.delete(componentId);
    return success();
  }

  public get(componentId: string): Component | undefined {
    return this.components.get(componentId);
  }

  public getComponents(): Component[] {
    return Array.from(this.components.values());
  }

  public getStarterComponents(): StarterComponent[] {
    return Array.from(this.components.values()).filter(
      (c): c is StarterComponent => c instanceof StarterComponent,
    );
  }

  public getTerminatorComponents(): TerminatorComponent[] {
    return Array.from(this.components.values()).filter(
      (c): c is TerminatorComponent => c instanceof TerminatorComponent,
    );
  }

  public getTransformComponents(): TransformComponent[] {
    return Array.from(this.components.values()).filter(
      (c): c is TransformComponent => c instanceof TransformComponent,
    );
  }

  public clone(): ComponentRegistry {
    const clone = new ComponentRegistry();
    this.components.forEach((component) => {
      const memento = component.createMemento();
      clone.register(restoreComponent(memento));
    });
    return clone;
  }

  public getTransformComponentsByUnitId(
    unitId: string,
  ): [TransformComponent, Parameter[]][] {
    const result: [TransformComponent, Parameter[]][] = [];
    for (const component of this.getTransformComponents()) {
      if (component.hasUnit(unitId)) {
        result.push([component, component.getLocalParametersByUnitId(unitId)]);
      }
    }
    return result;
  }

  // --- Memento --- //

  public createMemento(): ComponentRegistryMemento {
    return {
      components: Array.from(this.components.values()).map((value) =>
        value.createMemento(),
      ) as (
        | StarterComponentMemento
        | TerminatorComponentMemento
        | TransformComponentMemento
      )[],
    } as ComponentRegistryMemento;
  }

  public static restore(memento: ComponentRegistryMemento): ComponentRegistry {
    const registry = new ComponentRegistry();
    for (const componentMemento of memento.components) {
      const component = restoreComponent(componentMemento);
      registry.register(component);
    }
    return registry;
  }
}
