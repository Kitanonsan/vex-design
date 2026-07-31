import { ConfigurationError } from "./ConfigurationError";

export class ConfigurationNotFoundError extends ConfigurationError {
  constructor(public readonly id: string) {
    super(`Configuration with id '${id}' not found.`);
    this.name = "ConfigurationNotFoundError";
    Object.setPrototypeOf(this, ConfigurationNotFoundError.prototype);
  }
}
