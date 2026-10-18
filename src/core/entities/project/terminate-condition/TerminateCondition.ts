/**
 * A terminate condition for a graph cyclic.
 * User can bind a terminate condtion on both node and edge.
 */
export interface TerminateCondition {
  /** Terminate condition. */
  expression: string;
  /** Max interations for a loop.*/
  maxIterations: number;
  /** Action after termination.
   * @description "Stop": stop a graph execution.
   * @description "Continue": resume a graph execution with current data.
   */
  onTerminate: "Stop" | "Continue";
}

export interface EdgeTerminateCondition extends TerminateCondition {
  edgeId: string;
  /** Sample rate when computing an edge. */
  step: number;
  /** Action when a loop terminate on edge.
   * @description "Convergence": Use data at terminate point on edge as a sample,
   * and send to connecting component.
   * @description "FullPropagation": Resume edge expression computing until cover full distance of edge,
   * then send to connecting component.
   */
  terminateMode: "Convergence" | "FullPropagation";
}

export interface NodeTerminateCondition extends TerminateCondition {
  nodeId: string;
  /** Handle that will be a sample point to check a terminate condition.*/
  handleId: string;
}

export const DEFAULT_ITERATIONS = 1000;
export const DEFAULT_STEP = 0.1;
