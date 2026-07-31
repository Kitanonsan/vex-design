import { ProjectError } from "./ProjectError";

export class ProjectNotFoundError extends ProjectError {
  constructor(projectId: string) {
    super(`Project '${projectId}' not found.`);
    Object.setPrototypeOf(this, ProjectNotFoundError.prototype);
  }
}
