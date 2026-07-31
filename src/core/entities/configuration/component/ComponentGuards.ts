import { Component } from "./Component";
import { StarterComponent } from "./StarterComponent";
import { TerminatorComponent } from "./TerminatorComponent";
import { TransformComponent } from "./TransformComponent";

export function isStarterComponent(
  component: Component,
): component is StarterComponent {
  return component instanceof StarterComponent;
}

export function isTransformComponent(
  component: Component,
): component is TransformComponent {
  return component instanceof TransformComponent;
}

export function isTerminatorComponent(
  component: Component,
): component is TerminatorComponent {
  return component instanceof TerminatorComponent;
}
