import { RepositoryError } from "./RepositoryError";

export class RepositorySaveError extends RepositoryError {
  constructor(message: string) {
    super(`Failed to save entity: ${message}`);
    this.name = "RepositorySaveError";
    Object.setPrototypeOf(this, RepositorySaveError.prototype);
  }
}
