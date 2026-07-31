import { Configuration } from "@/core/entities/configuration/Configuration";
import { ConfigurationMemento } from "@/core/entities/memento/configuration-memento/ConfigurationMemento";
import { ConfigurationRepository } from "@/core/ports/repositories/ConfigurationRepository";
import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { failure, Result, success } from "@/shared/types/result";

declare global {
  interface Window {
    electron: {
      invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
    };
  }
}

export class ElectronConfigurationRepository implements ConfigurationRepository {
  async save(
    configuration: Configuration,
  ): Promise<Result<void, RepositorySaveError>> {
    const memento = configuration.createMemento();
    const result = (await window.electron.invoke("configuration-save", {
      id: configuration.id,
      data: memento,
    })) as { success: boolean };
    if (!result.success)
      return failure(new RepositorySaveError(configuration.id));
    return success();
  }

  async loadById(
    id: string,
  ): Promise<Result<Configuration | null, RepositoryLoadError>> {
    const result = (await window.electron.invoke("configuration-load", id)) as {
      success: boolean;
      data: ConfigurationMemento | null;
    };
    if (!result.success) return failure(new RepositoryLoadError(id));
    if (!result.data) return success(null);
    return success(Configuration.restore(result.data));
  }

  async deleteById(id: string): Promise<Result<void, RepositoryDeleteError>> {
    const result = (await window.electron.invoke(
      "configuration-delete",
      id,
    )) as {
      success: boolean;
    };
    if (!result.success) return failure(new RepositoryDeleteError(id));
    return success();
  }

  async list(): Promise<Result<ConfigurationDetail[], RepositoryLoadError>> {
    const result = (await window.electron.invoke("configuration-list")) as {
      success: boolean;
      data: ConfigurationDetail[];
    };
    if (!result.success)
      return failure(new RepositoryLoadError("Configuration Details"));
    return success(
      result.data.map((item) => ({
        ...item,
        createdDate: new Date(item.createdDate),
        lastModifiedDate: new Date(item.lastModifiedDate),
      })),
    );
  }

  async uploadImage(
    configurationId: string,
    componentId: string,
    image: File,
  ): Promise<Result<void, RepositorySaveError>> {
    const buffer = await image.arrayBuffer();
    const result = (await window.electron.invoke("configuration-upload-image", {
      configurationId,
      componentId,
      buffer: Array.from(new Uint8Array(buffer)),
    })) as { success: boolean };
    if (!result.success)
      return failure(new RepositorySaveError(configurationId));
    return success();
  }

  async deleteImage(
    configurationId: string,
    componentId: string,
  ): Promise<Result<void, RepositoryDeleteError>> {
    const result = (await window.electron.invoke("configuration-delete-image", {
      configurationId,
      componentId,
    })) as { success: boolean };
    if (!result.success)
      return failure(new RepositoryDeleteError(configurationId));
    return success();
  }
}
