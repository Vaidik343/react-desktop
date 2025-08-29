const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  scanNetwork: () => ipcRenderer.invoke("scan-network")
});
