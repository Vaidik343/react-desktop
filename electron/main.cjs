const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { exec } = require("child_process");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  if (!app.isPackaged) {
    // Dev mode → load Vite dev server
    win.loadURL("http://localhost:5173");
  } else {
    // Production build
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(createWindow);

// IPC: Scan local network using arp
ipcMain.handle("scan-network", async () => {
  return new Promise((resolve, reject) => {
    exec("arp -a", (err, stdout) => {
      if (err) return reject(err);

      const devices = stdout
        .split(/\r?\n/)
        .map(line => {
          const match = line.match(/(\d+\.\d+\.\d+\.\d+)\s+([a-f0-9:-]+)/i);
          return match ? { ip: match[1], mac: match[2] } : null;
        })
        .filter(Boolean);

      resolve(devices);
    });
  });
});
