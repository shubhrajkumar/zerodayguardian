import { existsSync, mkdirSync, readdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";

export const MONGO_PORT = 27017;
const mongoRoot = path.resolve(".local", "mongo");
const mongoDataDir = path.join(mongoRoot, "data");
const mongoLogDir = path.join(mongoRoot, "log");
const mongoLogPath = path.join(mongoLogDir, "mongod.log");
const isWindows = process.platform === "win32";
const mongoBinaryName = isWindows ? "mongod.exe" : "mongod";

/** Find mongod without a hardcoded install path. Returns null when missing. */
const findMongoBinary = () => {
  const explicit = process.env.MONGOD_BIN || process.env.MONGOD_PATH;
  if (explicit && existsSync(explicit)) return explicit;

  // Look on PATH first.
  for (const dir of String(process.env.PATH || "").split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, mongoBinaryName);
    if (existsSync(candidate)) return candidate;
  }

  if (!isWindows) return null;

  // Check installed MongoDB versions under the standard Windows folder.
  for (const root of ["C:\\Program Files\\MongoDB\\Server", "C:\\Program Files (x86)\\MongoDB\\Server"]) {
    if (!existsSync(root)) continue;
    let versions = [];
    try {
      versions = readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    } catch {
      continue;
    }
    for (const version of versions) {
      const candidate = path.join(root, version, "bin", mongoBinaryName);
      if (existsSync(candidate)) return candidate;
    }
  }

  return null;
};

export const isPortListening = (port, host = "127.0.0.1", timeoutMs = 800) =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });

export const ensureMongo = async () => {
  if (await isPortListening(MONGO_PORT)) return null;

  const mongoBinary = findMongoBinary();
  if (!mongoBinary) {
    console.warn(
      `[dev] MongoDB is not installed or not on PATH. Starting without a local MongoDB on 127.0.0.1:${MONGO_PORT}. ` +
        "Install MongoDB, start it on port 27017, or set MONGOD_BIN to the mongod binary. The app can still start, but database features will be unavailable."
    );
    return null;
  }

  mkdirSync(mongoDataDir, { recursive: true });
  mkdirSync(mongoLogDir, { recursive: true });

  const mongo = spawn(
    mongoBinary,
    [
      "--dbpath",
      mongoDataDir,
      "--bind_ip",
      "127.0.0.1",
      "--port",
      String(MONGO_PORT),
      "--logpath",
      mongoLogPath,
      "--wiredTigerCacheSizeGB",
      "0.25",
    ],
    {
      stdio: "ignore",
      windowsHide: true,
    }
  );

  let startError = null;
  mongo.once("error", (error) => {
    startError = error;
  });
  mongo.once("exit", (code) => {
    if (code !== 0 && !startError) startError = new Error(`mongod exited with code ${code}`);
  });

  for (let attempt = 0; attempt < 10; attempt += 1) {
    if (await isPortListening(MONGO_PORT)) return mongo;
    if (startError) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  if (mongo.exitCode === null) mongo.kill();
  console.warn(
    `[dev] Could not start MongoDB on 127.0.0.1:${MONGO_PORT}${
      startError ? ` (${startError.message})` : ""
    }. Starting without a local MongoDB. Check the log at ${mongoLogPath}.`
  );
  return null;
};

export const spawnCommand = (command, args, options = {}) =>
  spawn(command, args, {
    stdio: "inherit",
    shell: false,
    ...options,
  });

export const probeHttp = async (url, timeoutMs = 2500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return {
      ok: response.ok,
      status: response.status,
      url,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      url,
      error: String(error?.message || "request_failed"),
    };
  } finally {
    clearTimeout(timer);
  }
};
