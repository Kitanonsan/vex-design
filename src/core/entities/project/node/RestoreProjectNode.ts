import { ProjectNode } from "./ProjectNode";
import { StarterProjectNode } from "./StarterProjectNode";
import { TransformProjectNode } from "./TransformProjectNode";
import { TerminatorProjectNode } from "./TerminatorProjectNode";
import { ProjectNodeMemento } from "../../memento/project-memento/ProjectNodeMemento";

export function restoreProjectNode(memento: ProjectNodeMemento): ProjectNode {
  switch (memento.type) {
    case "Starter":
      return StarterProjectNode.restore(memento);
    case "Transform":
      return TransformProjectNode.restore(memento);
    case "Terminator":
      return TerminatorProjectNode.restore(memento);
    default: {
      const _exhaustive: never = memento;
      throw new Error(`Unknown node type: ${JSON.stringify(_exhaustive)}`);
    }
  }
}
