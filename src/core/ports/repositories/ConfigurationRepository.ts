import { Configuration } from "@/core/entities/configuration/Configuration";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";
import { RepositoryDeleteError } from "@/shared/errors/repository/RepositoryDeleteError";
import { RepositoryLoadError } from "@/shared/errors/repository/RepositoryLoadError";
import { RepositorySaveError } from "@/shared/errors/repository/RepositorySaveError";
import { Result } from "@/shared/types/result/Result";

export interface ConfigurationRepository {
  save(
    configuration: Configuration,
  ): Promise<Result<void, RepositorySaveError>>;

  loadById(
    id: string,
  ): Promise<Result<Configuration | null, RepositoryLoadError>>;

  deleteById(id: string): Promise<Result<void, RepositoryDeleteError>>;

  list(): Promise<Result<ConfigurationDetail[], RepositoryLoadError>>;

  uploadImage(
    configurationId: string,
    componentId: string,
    image: File,
  ): Promise<Result<void, RepositorySaveError>>;

  deleteImage(
    configurationId: string,
    componentId: string,
  ): Promise<Result<void, RepositoryDeleteError>>;
}
