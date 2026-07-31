import { RepositoryError } from "./RepositoryError";

export class RepositoryLoadError extends RepositoryError {
  constructor(message: string) {
    super(`Failed to load entity: ${message}`);
    this.name = "RepositoryLoadError";
    Object.setPrototypeOf(this, RepositoryLoadError.prototype);
  }
}
