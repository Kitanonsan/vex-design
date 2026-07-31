import { RepositoryError } from "./RepositoryError";

export class RepositoryDeleteError extends RepositoryError {
  constructor(message: string) {
    super(`Failed to delete entity: ${message}`);
    this.name = "RepositoryDeleteError";
    Object.setPrototypeOf(this, RepositoryDeleteError.prototype);
  }
}
