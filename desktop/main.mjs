// Electron main process for the MQTT Ext desktop app (Windows and macOS).
// It serves the static Next.js export from ./renderer over a private
// app:// scheme, so the page gets a stable, secure origin: localStorage keeps
// brokers between launches and the clipboard API works like in the extension.

import { app, BrowserWindow, Menu, net, protocol, shell } from "electron";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCHEME = "app";
const HOST = "mqtt-ext";
const APP_ORIGIN = `${SCHEME}://${HOST}`;
const RENDERER_DIR = path.join(import.meta.dirname, "renderer");
const isMac = process.platform === "darwin";

protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);

/** Maps app://mqtt-ext/<path> to a file inside RENDERER_DIR, refusing anything outside it. */
function handleAppRequest(request) {
  const { host, pathname } = new URL(request.url);
  if (host !== HOST) return new Response("Not found", { status: 404 });

  const relative = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
  const filePath = path.resolve(RENDERER_DIR, relative);
  if (filePath !== RENDERER_DIR && !filePath.startsWith(RENDERER_DIR + path.sep)) {
    return new Response("Forbidden", { status: 403 });
  }
  return net.fetch(pathToFileURL(filePath).toString());
}

function buildMenu() {
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    { role: "fileMenu" },
    { role: "editMenu" },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    { role: "windowMenu" },
    {
      role: "help",
      submenu: [
        {
          label: "MQTT Ext on GitHub",
          click: () => shell.openExternal("https://github.com/MqttExt/chrome-extension"),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const window = new BrowserWindow({
    title: "MQTT Ext",
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    show: false,
    backgroundColor: "#0e0f13",
    autoHideMenuBar: !isMac,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.once("ready-to-show", () => window.show());

  // Links that leave the app open in the system browser.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, url) => {
    if (url.startsWith(APP_ORIGIN)) return;
    event.preventDefault();
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
  });

  void window.loadURL(`${APP_ORIGIN}/index.html`);
  return window;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const [window] = BrowserWindow.getAllWindows();
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });

  app.whenReady().then(() => {
    protocol.handle(SCHEME, handleAppRequest);
    buildMenu();
    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (!isMac) app.quit();
  });
}
