import { exec } from "child_process";
import { promisify } from "util";
import dns from "dns/promises"; // ✅ Use promises API

const execAsync = promisify(exec);

function parseArpTable(text) {
  const lines = text.split(/\r?\n/);
  const entries = [];
  for (const line of lines) {
    const mWin = line.match(/(\d+\.\d+\.\d+\.\d+)\s+([0-9a-f:-]{11,})/i);
    const mUnix = line.match(/\((\d+\.\d+\.\d+\.\d+)\).*? at ([0-9a-f:]{11,})/i);
    if (mWin) entries.push({ ip: mWin[1], mac: mWin[2] });
    else if (mUnix) entries.push({ ip: mUnix[1], mac: mUnix[2] });
  }
  return entries;
}

async function resolveHostname(ip) {
  try {
    const hostnames = await dns.reverse(ip);
    return hostnames[0] || "";
  } catch {
    return "";
  }
}

export async function scanLocalNetwork(onDeviceFound, onScanComplete) {
  const subnet = "192.168.0"; // TODO: detect dynamically
  const pings = [];

  for (let i = 1; i <= 254; i++) {
    const ip = `${subnet}.${i}`;
    const cmd = process.platform === "win32" ? `ping -n 1 -w 250 ${ip}` : `ping -c 1 -W 1 ${ip}`;
    pings.push(execAsync(cmd).catch(() => null));
  }

  await Promise.allSettled(pings);

  const { stdout } = await execAsync("arp -a");
  const entries = parseArpTable(stdout);

  const devices = await Promise.all(
    entries.map(async ({ ip, mac }) => {
      const hostname = await resolveHostname(ip);
      const device = { ip, mac, hostname };
      onDeviceFound?.(device);
      return device;
    })
  );

  onScanComplete?.(devices);
  return devices;
}
