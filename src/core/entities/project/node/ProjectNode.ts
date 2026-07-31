import { ProjectNodeMemento } from "../../memento/project-memento/ProjectNodeMemento";
import { Quantity } from "../../unit/Quantity";

import { Coordinate } from "@/shared/types/position";

/**
 * A node in the graph, which is a instance of component in configuration.
 */
export abstract class ProjectNode {
  constructor(
    public readonly id: string,
    public readonly componentId: string,
    protected coordinate: Coordinate,
  ) {}

  move(coordinate: Coordinate) {
    this.coordinate = coordinate;
  }

  getCoordinate(): Coordinate {
    return { ...this.coordinate };
  }

  public abstract createMemento(): ProjectNodeMemento;
}
