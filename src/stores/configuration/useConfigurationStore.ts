import { ConfigurationDetail } from "@/shared/types/detail/ConfigurationDetail";
import { Configuration } from "@/core/entities/configuration/Configuration";
import {
  componentUsecases,
  configurationUseCases,
  dimensionUseCases,
  edgeUseCases,
  parameterUsecases,
  starterComponentUseCases,
  terminatorComponentUseCases,
  transformComponentUseCases,
  unitUseCases,
} from "@/lib/container";
import {
  ComponentNotFoundError,
  DuplicateComponentIdError,
  DuplicateComponentNameError,
  UnsupportedComponentTypeError,
} from "@/shared/errors/component";
import {
  ConfigurationNotFoundError,
  NoConfigurationLoadedError,
} from "@/shared/errors/configuration";
import {
  DimensionNotFoundError,
  DuplicateDimensionIdError,
  DuplicateDimensionNameError,
  DuplicateDimensionSymbolError,
} from "@/shared/errors/dimension";
import {
  DuplicateParameterIdError,
  DuplicateParameterNameError,
  DuplicateParameterVariableNameError,
  ParameterNotFoundError,
} from "@/shared/errors/parameter";
import {
  ConditionalExpressionIndexOutOfBoundsError,
  DuplicatePortIdError,
  DuplicatePortNameError,
  DuplicatePortVariableNameError,
  DuplicateRequiredPortIdError,
  PortNotFoundError,
  RequiredPortIdNotFoundError,
  UnsupportedPortTypeError,
} from "@/shared/errors/port";
import {
  RepositoryDeleteError,
  RepositoryLoadError,
  RepositorySaveError,
} from "@/shared/errors/repository";
import {
  DuplicateUnitIdError,
  DuplicateUnitNameError,
  DuplicateUnitSymbolError,
  UnitNotFoundError,
  UnitUnsupportedPrefixError,
  UnitZeroExponentError,
} from "@/shared/errors/unit";
import { Position } from "@/shared/types/position";
import { Prefix } from "@/shared/types/prefix/prefix";
import { failure, Result, success } from "@/shared/types/result";
import { create } from "zustand";
import { ConfigurationSignature } from "@/core/entities/configuration/signature/ConfigurationSignature";
import { getComponentImagePath } from "@/shared/utils/image/getComponentImagePath";

interface ConfigurationStore {
  configuration: Configuration | null;
  imageCache: Map<string, string>;
  configurationState: number;

  // --- Helper --- //
  refresh: () => void;
  resolveImages: () => Promise<void>;
  refreshImageCache: (componentId: string) => Promise<void>;

  // --- Configuration --- //
  createConfiguration: (
    name: string,
  ) => Promise<Result<void, RepositorySaveError>>;
  createConfigurationFrom: (
    configurationId: string,
    name: string,
  ) => Promise<Result<void, ConfigurationNotFoundError | RepositorySaveError>>;
  saveConfiguration: () => Promise<
    Result<void, RepositorySaveError | NoConfigurationLoadedError>
  >;
  loadConfiguration: (
    configurationId: string,
  ) => Promise<Result<void, ConfigurationNotFoundError | RepositoryLoadError>>;
  deleteConfiguration: (
    configurationId: string,
  ) => Promise<Result<void, RepositoryDeleteError>>;
  listConfiguration: () => Promise<
    Result<ConfigurationDetail[], RepositoryLoadError>
  >;

  updateName: (name: string) => Result<void, NoConfigurationLoadedError>;
  updateDescription: (
    description: string,
  ) => Result<void, NoConfigurationLoadedError>;
  resetConfigurationStore: () => void;
  getSignature: () => Result<
    ConfigurationSignature,
    NoConfigurationLoadedError
  >;

  // --- Dimension --- //
  addDimension: (data: {
    name: string;
    symbol: string;
  }) => Result<
    void,
    | DuplicateDimensionIdError
    | DuplicateDimensionNameError
    | DuplicateDimensionSymbolError
    | NoConfigurationLoadedError
  >;
  deleteDimension: (
    dimensionId: string,
  ) => Result<void, DimensionNotFoundError | NoConfigurationLoadedError>;

  // --- Unit --- //
  addUnit: (data: {
    name: string;
    symbol: string;
    derivedDimension: { dimensionId: string; exponent: number }[];
    conversionFactor: number;
    isPrefixable: boolean;
  }) => Result<
    void,
    | DuplicateUnitIdError
    | DuplicateUnitNameError
    | DuplicateUnitSymbolError
    | NoConfigurationLoadedError
  >;
  deleteUnit: (
    unitId: string,
  ) => Result<void, UnitNotFoundError | NoConfigurationLoadedError>;

  // --- Parameter --- //
  addParameter: (data: {
    name: string;
    symbol: string;
    variableName: string;
    description: string;
    derivedUnit: { unitId: string; prefix: Prefix; power: number }[];
    group: string;
  }) => Result<
    void,
    | UnitNotFoundError
    | UnitZeroExponentError
    | UnitUnsupportedPrefixError
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
    | NoConfigurationLoadedError
  >;
  deleteParameter: (
    parameterId: string,
  ) => Result<void, ParameterNotFoundError | NoConfigurationLoadedError>;
  updateParameterDescription: (
    parameterId: string,
    description: string,
  ) => Result<void, ParameterNotFoundError | NoConfigurationLoadedError>;

  // --- Edge --- //
  updateEdgeVariableName: (
    variableName: string,
  ) => Result<void, NoConfigurationLoadedError>;
  updateEdgeUnit: (
    derivedUnit: {
      unitId: string;
      prefix: Prefix;
      power: number;
    }[],
  ) => Result<
    void,
    | UnitNotFoundError
    | UnitZeroExponentError
    | UnitUnsupportedPrefixError
    | NoConfigurationLoadedError
  >;
  updateEdgeExpression: (
    parameterId: string,
    expression: string,
  ) => Result<void, ParameterNotFoundError | NoConfigurationLoadedError>;
  changeEdgeExpressionMode: (
    mode: "Transform" | "Passthrough",
  ) => Result<void, NoConfigurationLoadedError>;
  updateEdgeDefaultValue: (
    value: number,
  ) => Result<void, NoConfigurationLoadedError>;
  resetEdgeUnit: () => Result<void, NoConfigurationLoadedError>;

  // --- Component --- //
  addComponent: (
    name: string,
    type: "Starter" | "Terminator" | "Transform",
  ) => Result<
    void,
    | DuplicateComponentIdError
    | DuplicateComponentNameError
    | NoConfigurationLoadedError
  >;
  deleteComponent: (
    componentId: string,
  ) => Result<void, ComponentNotFoundError | NoConfigurationLoadedError>;
  updateComponentDisplayName: (
    componentId: string,
    displayName: string,
  ) => Result<void, ComponentNotFoundError | NoConfigurationLoadedError>;
  updateComponentImageSource: (
    componentId: string,
    image: File,
  ) => Promise<
    Result<
      void,
      RepositorySaveError | ComponentNotFoundError | NoConfigurationLoadedError
    >
  >;
  updateComponentImagePosition: (
    componentId: string,
    position: { x: number; y: number },
  ) => Result<void, ComponentNotFoundError | NoConfigurationLoadedError>;
  updateComponentImageZoom: (
    componentId: string,
    zoom: number,
  ) => Result<void, ComponentNotFoundError | NoConfigurationLoadedError>;
  deleteComponentImage: (
    componentId: string,
  ) => Promise<
    Result<
      void,
      | RepositoryDeleteError
      | ComponentNotFoundError
      | NoConfigurationLoadedError
    >
  >;

  // --- Starter --- //
  starterChangeMode: (
    componentId: string,
    mode: "Shared" | "Independent",
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | NoConfigurationLoadedError
  >;
  starterAddPort: (
    componentId: string,
    data: {
      portName: string;
      portPosition: Position;
    },
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
    | NoConfigurationLoadedError
  >;
  starterDeletePort: (
    componentId: string,
    portId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | NoConfigurationLoadedError
  >;

  // --- Terminator --- //
  terminatorAddPort: (
    componentId: string,
    data: {
      portName: string;
      portPosition: Position;
    },
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
    | NoConfigurationLoadedError
  >;
  terminatorDeletePort: (
    componentId: string,
    portId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | NoConfigurationLoadedError
  >;

  // --- Transform --- //
  transformAddPort: (
    componentId: string,
    data:
      | {
          type: "Input";
          name: string;
          position: Position;
          variableName: string;
        }
      | { type: "Output"; name: string; position: Position }
      | {
          type: "Bidirectional";
          name: string;
          position: Position;
          variableName: string;
        },
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicatePortIdError
    | DuplicatePortNameError
    | DuplicatePortVariableNameError
    | NoConfigurationLoadedError
  >;
  transformDeletePort: (
    componentId: string,
    portId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | NoConfigurationLoadedError
  >;
  transformAddLocalParameter: (
    componentId: string,
    data: {
      name: string;
      symbol: string;
      variableName: string;
      description: string;
      derivedUnit: { unitId: string; prefix: Prefix; power: number }[];
    },
  ) => Result<
    void,
    | UnitNotFoundError
    | UnitZeroExponentError
    | UnitUnsupportedPrefixError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | DuplicateParameterIdError
    | DuplicateParameterNameError
    | DuplicateParameterVariableNameError
    | NoConfigurationLoadedError
  >;
  transformDeleteLocalParameter: (
    componentId: string,
    localParameterId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | ParameterNotFoundError
    | NoConfigurationLoadedError
  >;
  transformUpdateDefaultExpression: (
    componentId: string,
    portId: string,
    parameterId: string,
    expression: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | ParameterNotFoundError
    | UnsupportedPortTypeError
    | NoConfigurationLoadedError
  >;
  transformAddConditionalExpression: (
    componentId: string,
    portId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | NoConfigurationLoadedError
  >;
  transformUpdateConditionalGuard: (
    componentId: string,
    portId: string,
    index: number,
    statement: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
    | NoConfigurationLoadedError
  >;
  transformUpdateConditionalExpression: (
    componentId: string,
    portId: string,
    index: number,
    parameterId: string,
    expression: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
    | ParameterNotFoundError
    | NoConfigurationLoadedError
  >;
  transformDeleteConditionalExpression: (
    componentId: string,
    portId: string,
    index: number,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | ConditionalExpressionIndexOutOfBoundsError
    | NoConfigurationLoadedError
  >;
  transformAddRequiredPort: (
    componentId: string,
    portId: string,
    requiredPortId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | DuplicateRequiredPortIdError
    | NoConfigurationLoadedError
  >;
  transformDeleteRequiredPort: (
    componentId: string,
    portId: string,
    requiredPortId: string,
  ) => Result<
    void,
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
    | RequiredPortIdNotFoundError
    | NoConfigurationLoadedError
  >;
  transformChangeMode: (
    componentId: string,
    portId: string,
    mode: "Trigger" | "All" | "Any",
  ) => Result<
    boolean,
    | NoConfigurationLoadedError
    | ComponentNotFoundError
    | UnsupportedComponentTypeError
    | PortNotFoundError
    | UnsupportedPortTypeError
  >;
}

export const useConfigurationStore = create<ConfigurationStore>((set, get) => ({
  configuration: null,
  imageCache: new Map(),
  configurationState: 0,

  // --- Helper --- //

  refresh: () => {
    set((state) => ({ configurationState: state.configurationState + 1 }));
  },

  resolveImages: async () => {
    const config = get().configuration;
    if (!config) return;

    const components = config.getComponentRegistry().getComponents();
    const cache = new Map<string, string>();

    await Promise.all(
      components.map(async (component) => {
        if (!component.getImageSource()) return;
        const path = await getComponentImagePath(config.id, component.id);
        if (path) cache.set(component.id, path);
      }),
    );

    set({ imageCache: cache });
    get().refresh();
  },

  refreshImageCache: async (componentId) => {
    const config = get().configuration;
    if (!config) return;

    const component = config.getComponentRegistry().get(componentId);
    const newCache = new Map(get().imageCache);

    if (!component || !component.getImageSource()) {
      newCache.delete(componentId);
    } else {
      const path = await getComponentImagePath(config.id, componentId);
      if (path) newCache.set(componentId, path);
      else newCache.delete(componentId);
    }

    set({ imageCache: newCache });
    get().refresh();
  },

  // --- Configuration --- //
  createConfiguration: async (name) => {
    const result = await configurationUseCases.create(name);
    if (result.success) get().refresh();
    return result;
  },

  createConfigurationFrom: async (configurationId, name) => {
    const result = await configurationUseCases.createFrom(
      configurationId,
      name,
    );
    if (result.success) get().refresh();
    return result;
  },

  saveConfiguration: async () => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = await configurationUseCases.save(config);
    if (result.success) {
      get().refresh();
    }
    return result;
  },

  loadConfiguration: async (id) => {
    const result = await configurationUseCases.load(id);
    if (!result.success) return result;
    set({ configuration: result.value });
    await get().resolveImages();
    return success();
  },

  deleteConfiguration: async (configurationId) => {
    const result = await configurationUseCases.deleteById(configurationId);
    if (result.success) get().refresh();
    return result;
  },

  listConfiguration: async () => {
    return configurationUseCases.list();
  },

  updateName: (name) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    configurationUseCases.updateName(config, name);
    get().refresh();
    return success();
  },

  updateDescription: (description) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    configurationUseCases.updateDescription(config, description);
    get().refresh();
    return success();
  },

  resetConfigurationStore: () => {
    set({
      configuration: null,
      imageCache: new Map(),
      configurationState: 0,
    });
  },

  getSignature: () => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    return success(configurationUseCases.getSignature(config));
  },

  // --- Dimension --- //
  addDimension: (data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = dimensionUseCases.addDimension(config, data);
    if (result.success) get().refresh();
    return result;
  },

  deleteDimension: (dimensionId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = dimensionUseCases.deleteDimension(config, dimensionId);
    if (result.success) get().refresh();
    return result;
  },

  // --- Unit --- //
  addUnit: (data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = unitUseCases.addUnit(config, data);
    if (result.success) get().refresh();
    return result;
  },

  deleteUnit: (unitId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = unitUseCases.deleteUnit(config, unitId);
    if (result.success) get().refresh();
    return result;
  },

  // --- Parameter --- //
  addParameter: (data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = parameterUsecases.addParameter(config, data);
    if (result.success) get().refresh();
    return result;
  },

  deleteParameter: (parameterId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = parameterUsecases.deleteParameter(config, parameterId);
    if (result.success) get().refresh();
    return result;
  },

  updateParameterDescription: (parameterId, description) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = parameterUsecases.updateParameterDescription(
      config,
      parameterId,
      description,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Edge --- //
  updateEdgeVariableName: (variableName) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    edgeUseCases.updateEdgeVariableName(config, variableName);
    get().refresh();
    return success();
  },

  updateEdgeUnit: (derivedUnit) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = edgeUseCases.updateEdgeUnit(config, derivedUnit);
    if (result.success) get().refresh();
    return result;
  },

  updateEdgeExpression: (parameterId, expression) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = edgeUseCases.updateEdgeExpression(
      config,
      parameterId,
      expression,
    );
    if (result.success) get().refresh();
    return result;
  },

  changeEdgeExpressionMode: (mode) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    edgeUseCases.changeEdgeExpressionMode(config, mode);
    get().refresh();
    return success();
  },

  updateEdgeDefaultValue: (value) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    edgeUseCases.updateEdgeDefaultValue(config, value);
    get().refresh();
    return success();
  },

  resetEdgeUnit: () => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    edgeUseCases.resetEdgeUnit(config);
    get().refresh();
    return success();
  },
  // --- Component --- //
  addComponent: (name, type) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = componentUsecases.addComponent(config, name, type);
    if (result.success) get().refresh();
    return result;
  },

  deleteComponent: (componentId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = componentUsecases.deleteComponent(config, componentId);
    if (result.success) get().refresh();
    return result;
  },

  updateComponentDisplayName: (componentId, displayName) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = componentUsecases.updateDisplayName(
      config,
      componentId,
      displayName,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateComponentImagePosition: (componentId, position) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = componentUsecases.updateImagePosition(
      config,
      componentId,
      position,
    );
    if (result.success) get().refresh();
    return result;
  },

  updateComponentImageZoom: (componentId, zoom) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = componentUsecases.updateImageZoom(config, componentId, zoom);
    if (result.success) get().refresh();
    return result;
  },

  updateComponentImageSource: async (componentId, image) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = await componentUsecases.updateImageSource(
      config,
      componentId,
      image,
    );
    if (result.success) {
      get().refresh();
      await get().refreshImageCache(componentId);
    }
    return result;
  },

  deleteComponentImage: async (componentId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = await componentUsecases.deleteImage(config, componentId);
    if (result.success) {
      get().refresh();
      await get().refreshImageCache(componentId);
    }
    return result;
  },

  // --- Starter --- //
  starterChangeMode: (componentId, mode) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = starterComponentUseCases.changeMode(
      config,
      componentId,
      mode,
    );
    if (result.success) get().refresh();
    return result;
  },

  starterAddPort: (componentId, data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = starterComponentUseCases.addPort(config, componentId, data);
    if (result.success) get().refresh();
    return result;
  },

  starterDeletePort: (componentId, portId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = starterComponentUseCases.deletePort(
      config,
      componentId,
      portId,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Terminator --- //
  terminatorAddPort: (componentId, data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = terminatorComponentUseCases.addPort(
      config,
      componentId,
      data,
    );
    if (result.success) get().refresh();
    return result;
  },

  terminatorDeletePort: (componentId, portId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = terminatorComponentUseCases.deletePort(
      config,
      componentId,
      portId,
    );
    if (result.success) get().refresh();
    return result;
  },

  // --- Transform --- //
  transformAddPort: (componentId, data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.addPort(
      config,
      componentId,
      data,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformDeletePort: (componentId, portId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.deletePort(
      config,
      componentId,
      portId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformAddLocalParameter: (componentId, data) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.addLocalParameter(
      config,
      componentId,
      data,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformDeleteLocalParameter: (componentId, localParameterId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.deleteLocalParameter(
      config,
      componentId,
      localParameterId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformUpdateDefaultExpression: (
    componentId,
    portId,
    parameterId,
    expression,
  ) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.updateDefaultExpression(
      config,
      componentId,
      portId,
      parameterId,
      expression,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformAddConditionalExpression: (componentId, portId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.addConditionalExpression(
      config,
      componentId,
      portId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformUpdateConditionalGuard: (componentId, portId, index, statement) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.updateConditionalGuard(
      config,
      componentId,
      portId,
      index,
      statement,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformUpdateConditionalExpression: (
    componentId,
    portId,
    index,
    parameterId,
    expression,
  ) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.updateConditionalExpression(
      config,
      componentId,
      portId,
      index,
      parameterId,
      expression,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformDeleteConditionalExpression: (componentId, portId, index) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.deleteConditionalExpression(
      config,
      componentId,
      portId,
      index,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformAddRequiredPort: (componentId, portId, requiredPortId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.addRequiredPort(
      config,
      componentId,
      portId,
      requiredPortId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformDeleteRequiredPort: (componentId, portId, requiredPortId) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.deleteRequiredPort(
      config,
      componentId,
      portId,
      requiredPortId,
    );
    if (result.success) get().refresh();
    return result;
  },

  transformChangeMode: (componentId, portId, mode) => {
    const config = get().configuration;
    if (!config) return failure(new NoConfigurationLoadedError());
    const result = transformComponentUseCases.changePortMode(
      config,
      componentId,
      portId,
      mode,
    );
    if (result.success) get().refresh();
    return result;
  },
}));
