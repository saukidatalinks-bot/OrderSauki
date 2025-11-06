import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function resolvePath(relativePath) {
  return path.join(ROOT_DIR, relativePath);
}

export async function readJSON(relativePath, defaultValue = undefined) {
  const filePath = resolvePath(relativePath);
  try {
    const data = await fs.readFile(filePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      if (defaultValue !== undefined) {
        await writeJSON(relativePath, defaultValue);
        return defaultValue;
      }
      throw error;
    }
    throw error;
  }
}

export async function writeJSON(relativePath, data) {
  const filePath = resolvePath(relativePath);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const payload = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, payload, "utf8");
}

export async function updateJSON(relativePath, updater) {
  const current = await readJSON(relativePath, undefined);
  const nextValue = await updater(current);
  await writeJSON(relativePath, nextValue);
  return nextValue;
}

export const dataPaths = {
  products: "data/products.json",
  orders: "data/orders.json",
  admins: "data/admins.json",
  config: "data/config.json",
};

