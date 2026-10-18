import { Coordinate } from "@/shared/types/position";
import { ProjectNode } from "./ProjectNode";
import { TerminatorProjectNodeMemento } from "../../memento/project-memento/ProjectNodeMemento";

/**
 * A terminator component performin as an endpoint of graph.
 */
export class TerminatorProjectNode extends ProjectNode {
  private constructor(id: string, componentId: string, coordinate: Coordinate) {
    super(id, componentId, coordinate);
  }

  /**
   * Create a terminator node.
   * @param id - Node ID.
   * @param componentId - Prototype component ID.
   * @param coordinate  - Coordinate in a graph.
   */
  public static create(
    id: string,
    componentId: string,
    coordinate: Coordinate,
  ): TerminatorProjectNode {
    return new TerminatorProjectNode(id, componentId, coordinate);
  }

  // --- Synchronize --- //

  /**
   * Synchronize terminator node data with current configuration.
   */
  //With current version, terminator node doesn't have node data.
  public synchronize(): boolean {
    return false;
  }

  // --- Memento --- //

  public createMemento(): TerminatorProjectNodeMemento {
    return {
      type: "Terminator",
      id: this.id,
      componentId: this.componentId,
      coordinate: this.coordinate,
    };
  }

  public static restore(
    memento: TerminatorProjectNodeMemento,
  ): TerminatorProjectNode {
    return new TerminatorProjectNode(
      memento.id,
      memento.componentId,
      memento.coordinate,
    );
  }
}
