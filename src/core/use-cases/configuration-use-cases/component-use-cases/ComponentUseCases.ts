import { Configuration } from "@/core/entities/configuration/Configuration";
import { ConfigurationRepository } from "@/core/ports/repositories/ConfigurationRepository";
import {
  ComponentNotFoundError,
  DuplicateComponentIdError,
  DuplicateComponentNameError,
} from "@/shared/errors/component";

import {
  RepositoryDeleteError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import { Result } from "@/shared/types/result";

import { v4 as uuidv4 } from "uuid";

export class ComponentUsecases {
  constructor(private configurationRepository: ConfigurationRepository) {}

  addComponent(
    configuration: Configuration,
    name: string,
    type: "Starter" | "Terminator" | "Transform",
  ): Result<void, DuplicateComponentIdError | DuplicateComponentNameError> {
    return configuration.addComponent(uuidv4(), name, type);
  }

  deleteComponent(
    configuration: Configuration,
    id: string,
  ): Result<void, ComponentNotFoundError> {
    return configuration.deleteComponent(id);
  }

  updateDisplayName(
    configuration: Configuration,
    id: string,
    displayName: string,
  ): Result<void, ComponentNotFoundError> {
    return configuration.updateDisplayName(id, displayName);
  }

  async updateImageSource(
    configuration: Configuration,
    componentId: string,
    image: File,
  ): Promise<Result<void, RepositorySaveError | ComponentNotFoundError>> {
    //Upload Image
    const uploadResult = await this.configurationRepository.uploadImage(
      configuration.id,
      componentId,
      image,
    );
    if (!uploadResult.success) return uploadResult;

    //Get path
    const imagePath = `${configuration.id}/${componentId}`;

    //Update imageSource ใ
    const updateResult = configuration.updateImageSource(
      componentId,
      imagePath,
    );
    if (!updateResult.success) return updateResult;

    //Save Configuration
    return this.configurationRepository.save(configuration);
  }

  updateImagePosition(
    configuration: Configuration,
    id: string,
    position: { x: number; y: number },
  ): Result<void, ComponentNotFoundError> {
    return configuration.updateImagePosition(id, position);
  }

  updateImageZoom(
    configuration: Configuration,
    id: string,
    zoom: number,
  ): Result<void, ComponentNotFoundError> {
    return configuration.updateImageZoom(id, zoom);
  }

  async deleteImage(
    configuration: Configuration,
    componentId: string,
  ): Promise<Result<void, RepositoryDeleteError | ComponentNotFoundError>> {
    const deleteResult = await this.configurationRepository.deleteImage(
      configuration.id,
      componentId,
    );

    if (!deleteResult.success) return deleteResult;

    const updateResult = configuration.updateImageSource(componentId, "");
    if (!updateResult.success) return updateResult;

    return this.configurationRepository.save(configuration);
  }
}
