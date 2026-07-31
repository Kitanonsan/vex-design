import { ComponentMemento } from "../../memento/configuration-memento/component-memento/ComponentMemento";
import { Component } from "./Component";
import { StarterComponent } from "./StarterComponent";
import { TerminatorComponent } from "./TerminatorComponent";
import { TransformComponent } from "./TransformComponent";

export function restoreComponent(memento: ComponentMemento): Component {
  switch (memento.componentType) {
    case "Starter":
      return StarterComponent.restore(memento);
    case "Terminator":
      return TerminatorComponent.restore(memento);
    case "Transform":
      return TransformComponent.restore(memento);
    default:
      throw new Error("Unknown component");
  }
}
