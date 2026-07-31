import {
  EdgeTerminateCondition,
  NodeTerminateCondition,
} from "../../project/terminate-condition/TerminateCondition";
import { ProjectEdgeMemento } from "./ProjectEdgeMemento";
import { ProjectNodeMemento } from "./ProjectNodeMemento";

export interface ProjectMemento {
  id: string;
  name: string;
  description: string;
  configurationId: string;
  owner: string;
  createdDate: string;
  lastModifiedDate: string;
  nodes: ProjectNodeMemento[];
  edges: ProjectEdgeMemento[];
  nodeTerminateConditions: NodeTerminateCondition[];
  edgeTerminateConditions: EdgeTerminateCondition[];
}
