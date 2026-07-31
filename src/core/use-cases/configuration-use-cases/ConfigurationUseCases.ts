import { Configuration } from "@/core/entities/configuration/Configuration";
import { ConfigurationRepository } from "@/core/ports/repositories/ConfigurationRepository";
import { ConfigurationNotFoundError } from "@/shared/errors/configuration";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { failure, Result, success } from "@/shared/types/result";
import { v4 as uuidv4 } from "uuid";
import { ConfigurationDetail } from "../../../shared/types/detail/ConfigurationDetail";
import { ConfigurationSignature } from "@/core/entities/configuration/signature/ConfigurationSignature";

export class ConfigurationUseCases {
  constructor(private configurationRepository: ConfigurationRepository) {}

  async create(name: string): Promise<Result<void, RepositorySaveError>> {
    const configuration = new Configuration(uuidv4(), "user", name);
    return this.configurationRepository.save(configuration);
  }

  async createFrom(
    configurationId: string,
    newName: string,
  ): Promise<Result<void, ConfigurationNotFoundError | RepositorySaveError>> {
    const loadResult =
      await this.configurationRepository.loadById(configurationId);
    if (!loadResult.success) return loadResult;
    if (!loadResult.value)
      return failure(new ConfigurationNotFoundError(configurationId));

    const cloned = loadResult.value.clone(
      uuidv4(),
      loadResult.value.owner,
      newName,
    );

    return this.configurationRepository.save(cloned);
  }

  async save(
    configuration: Configuration,
  ): Promise<Result<void, RepositorySaveError>> {
    const result = await this.configurationRepository.save(configuration);
    if (result.success) {
      configuration.markSaved();
    }
    return result;
  }

  async load(
    id: string,
  ): Promise<
    Result<Configuration, ConfigurationNotFoundError | RepositoryLoadError>
  > {
    const result = await this.configurationRepository.loadById(id);
    if (!result.success) return result;
    if (!result.value) return failure(new ConfigurationNotFoundError(id));

    return success(result.value);
  }

  async deleteById(id: string): Promise<Result<void, RepositoryDeleteError>> {
    return this.configurationRepository.deleteById(id);
  }

  async list(): Promise<Result<ConfigurationDetail[], RepositoryLoadError>> {
    return this.configurationRepository.list();
  }

  updateName(configuration: Configuration, newName: string): void {
    configuration.updateName(newName);
  }

  updateDescription(
    configuration: Configuration,
    newDescription: string,
  ): void {
    configuration.updateDescription(newDescription);
  }

  getSignature(configuration: Configuration): ConfigurationSignature {
    return configuration.getSignature();
  }
}
