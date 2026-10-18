import { ProjectNodeMemento } from "../../memento/project-memento/ProjectNodeMemento";
import { Coordinate } from "@/shared/types/position";

/**
 *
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
