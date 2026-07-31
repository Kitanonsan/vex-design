import { ProjectNode } from "./ProjectNode";
import { StarterProjectNode } from "./StarterProjectNode";
import { TerminatorProjectNode } from "./TerminatorProjectNode";
import { TransformProjectNode } from "./TransformProjectNode";

export function isStarterProjectNode(
  node: ProjectNode,
): node is StarterProjectNode {
  return node instanceof StarterProjectNode;
}

export function isTransformProjectNode(
  node: ProjectNode,
): node is TransformProjectNode {
  return node instanceof TransformProjectNode;
}

export function isTerminatorProjectNode(
  node: ProjectNode,
): node is TerminatorProjectNode {
  return node instanceof TerminatorProjectNode;
}
