const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const serve = require("electron-serve").default || require("electron-serve");

const appServe = serve({ directory: path.join(__dirname, "../out") });

let mainWindow;

// --- Paths --- //
const USER_DATA = app.getPath("userData");
const CONFIG_DIR = path.join(USER_DATA, "configurations");
const PROJECT_DIR = path.join(USER_DATA, "projects");

// --- Setup Directories --- //
function ensureDirectories() {
  console.log("userData:", app.getPath("userData"));
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROJECT_DIR)) {
    fs.mkdirSync(PROJECT_DIR, { recursive: true });
  }
}

// --- Window --- //
function createWindow() {
  ensureDirectories();

  mainWindow = new BrowserWindow({
    title: "VEx Design",
    icon: path.join(__dirname, "../public/logos/VExDesignWhite.svg"),
    width: 1200,
    height: 800,
    frame: true,
    fullscreen: false,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  mainWindow.maximize();

  const isDev = process.env.NODE_ENV === "development";
  if (isDev) {
    mainWindow.loadURL("http://localhost:3000");
  } else {
    appServe(mainWindow).then(() => {
      mainWindow.loadURL("app://-");
    });
  }
}

// --- App Events --- //
app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// ========================== //
// Configuration IPC Handlers //
// ========================== //

ipcMain.handle("configuration-save", async (_, { id, data }) => {
  try {
    const dir = path.join(CONFIG_DIR, id);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(dir, `${id}.json`),
      JSON.stringify(data, null, 2),
    );
    return { success: true };
  } catch (e) {
    console.error("configuration-save error:", e);
    return { success: false };
  }
});

ipcMain.handle("configuration-load", async (_, id) => {
  try {
    const file = path.join(CONFIG_DIR, id, `${id}.json`);
    if (!fs.existsSync(file)) return { success: true, data: null };
    const data = JSON.parse(fs.readFileSync(file, "utf-8"));
    return { success: true, data };
  } catch (e) {
    console.error("configuration-load error:", e);
    return { success: false, data: null };
  }
});

ipcMain.handle("configuration-list", async () => {
  try {
    if (!fs.existsSync(CONFIG_DIR)) return { success: true, data: [] };
    const dirs = fs.readdirSync(CONFIG_DIR);
    const configs = [];
    for (const dir of dirs) {
      try {
        const file = path.join(CONFIG_DIR, dir, `${dir}.json`);
        if (!fs.existsSync(file)) continue;
        const data = JSON.parse(fs.readFileSync(file, "utf-8"));
        configs.push({
          id: data.id,
          name: data.name,
          description: data.description,
          createdDate: data.createdDate,
          lastModifiedDate: data.lastModifiedDate,
          owner: data.owner,
        });
      } catch {
        continue;
      }
    }
    return { success: true, data: configs };
  } catch (e) {
    console.error("configuration-list error:", e);
    return { success: false, data: [] };
  }
});

ipcMain.handle("configuration-delete", async (_, id) => {
  try {
    const dir = path.join(CONFIG_DIR, id);
    if (!fs.existsSync(dir)) return { success: true };
    fs.rmSync(dir, { recursive: true });
    return { success: true };
  } catch (e) {
    console.error("configuration-delete error:", e);
    return { success: false };
  }
});

ipcMain.handle(
  "configuration-upload-image",
  async (_, { configurationId, componentId, buffer }) => {
    try {
      const dir = path.join(CONFIG_DIR, configurationId);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(
        path.join(dir, `${componentId}.png`),
        Buffer.from(buffer),
      );
      return { success: true };
    } catch (e) {
      console.error("configuration-upload-image error:", e);
      return { success: false };
    }
  },
);

ipcMain.handle(
  "configuration-delete-image",
  async (_, { configurationId, componentId }) => {
    try {
      const file = path.join(CONFIG_DIR, configurationId, `${componentId}.png`);
      if (!fs.existsSync(file)) return { success: true };
      fs.unlinkSync(file);
      return { success: true };
    } catch (e) {
      console.error("configuration-delete-image error:", e);
      return { success: false };
    }
  },
);

ipcMain.handle("get-image-path", (_, { configurationId, componentId }) => {
  const imagePath = path.join(
    CONFIG_DIR,
    configurationId,
    `${componentId}.png`,
  );
  if (!fs.existsSync(imagePath)) return null;
  const buffer = fs.readFileSync(imagePath);
  return `data:image/png;base64,${buffer.toString("base64")}`;
});

// ===================== //
// Project IPC Handlers   //
// ===================== //

ipcMain.handle("project-save", async (_, { id, data }) => {
  try {
    const dir = path.join(PROJECT_DIR, id);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(dir, `${id}.json`),
      JSON.stringify(data, null, 2),
    );
    return { success: true };
  } catch (e) {
    console.error("project-save error:", e);
    return { success: false };
  }
});

ipcMain.handle("project-load", async (_, id) => {
  try {
    const file = path.join(PROJECT_DIR, id, `${id}.json`);
    if (!fs.existsSync(file)) return { success: true, data: null };
    const data = JSON.parse(fs.readFileSync(file, "utf-8"));
    return { success: true, data };
  } catch (e) {
    console.error("project-load error:", e);
    return { success: false, data: null };
  }
});

ipcMain.handle("project-list", async () => {
  try {
    if (!fs.existsSync(PROJECT_DIR)) return { success: true, data: [] };
    const dirs = fs.readdirSync(PROJECT_DIR);
    const projects = [];
    for (const dir of dirs) {
      try {
        const file = path.join(PROJECT_DIR, dir, `${dir}.json`);
        if (!fs.existsSync(file)) continue;
        const data = JSON.parse(fs.readFileSync(file, "utf-8"));
        projects.push({
          id: data.id,
          name: data.name,
          configurationId: data.configurationId,
          description: data.description,
          createdDate: data.createdDate,
          lastModifiedDate: data.lastModifiedDate,
          owner: data.owner,
        });
      } catch {
        continue;
      }
    }
    return { success: true, data: projects };
  } catch (e) {
    console.error("project-list error:", e);
    return { success: false, data: [] };
  }
});

ipcMain.handle("project-delete", async (_, id) => {
  try {
    const dir = path.join(PROJECT_DIR, id);
    if (!fs.existsSync(dir)) return { success: true };
    fs.rmSync(dir, { recursive: true });
    return { success: true };
  } catch (e) {
    console.error("project-delete error:", e);
    return { success: false };
  }
});

// ==================== //
// Settings IPC Handler //
// ==================== //

ipcMain.handle("read-config", async () => {
  try {
    const file = path.join(USER_DATA, "settings.json");
    if (!fs.existsSync(file)) return { theme: "light", language: "en" };
    const data = fs.readFileSync(file, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return { error: "Cannot read config" };
  }
});
