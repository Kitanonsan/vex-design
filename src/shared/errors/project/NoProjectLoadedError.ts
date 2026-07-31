import { ProjectError } from "./ProjectError";

export class NoProjectLoadedError extends ProjectError {
  constructor() {
    super("No project is currently loaded.");
    Object.setPrototypeOf(this, NoProjectLoadedError.prototype);
  }
}
