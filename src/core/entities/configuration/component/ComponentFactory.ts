import { StarterComponent } from "./StarterComponent";
import { TerminatorComponent } from "./TerminatorComponent";
import { TransformComponent } from "./TransformComponent";

export const ComponentFactory = {
  Starter: (id: string, name: string): StarterComponent =>
    new StarterComponent(id, name),

  Terminator: (id: string, name: string): TerminatorComponent =>
    new TerminatorComponent(id, name),

  Transform: (id: string, name: string): TransformComponent =>
    new TransformComponent(id, name),
};
