import express from "express";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { createProductRouter } from "./routes/productRoutes.js";
import { createAdminRouter } from "./routes/adminRoutes.js";
import { readJSON, dataPaths } from "./utils/fileHelper.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const TOKEN_TTL_MS = Number(process.env.ADMIN_SESSION_TTL || 1000 * 60 * 60 * 12);

const DEFAULT_PAYMENT = {
  bank: "Opay",
  accountName: "Abdullahi Adam Usman",
  accountNumber: "8164135836",
};

const activeTokens = new Map();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function issueToken(username) {
  const token = crypto.randomBytes(48).toString("hex");
  activeTokens.set(token, {
    username,
    issuedAt: Date.now(),
  });
  return token;
}

function revokeToken(token) {
  activeTokens.delete(token);
}

function extractToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

function requireAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token || !activeTokens.has(token)) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const session = activeTokens.get(token);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const isExpired = Date.now() - session.issuedAt > TOKEN_TTL_MS;
    if (isExpired) {
      activeTokens.delete(token);
      return res.status(401).json({ message: "Session expired" });
    }

    req.adminUser = session.username;
    req.token = token;
    next();
  } catch (error) {
    console.error("Failed to verify admin token", error);
    res.status(500).json({ message: "Authentication failed" });
  }
}

app.use((req, res, next) => {
  res.setHeader("X-Powered-By", "Sauki Data Links Platform");
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(
  "/api",
  createProductRouter({
    products: dataPaths.products,
    orders: dataPaths.orders,
    config: dataPaths.config,
  }),
);

app.use(
  "/api",
  createAdminRouter(
    {
      products: dataPaths.products,
      orders: dataPaths.orders,
      config: dataPaths.config,
      admins: dataPaths.admins,
    },
    { requireAdmin, issueToken, revokeToken },
  ),
);

const PUBLIC_DIR = path.join(__dirname, "public");
app.use(express.static(PUBLIC_DIR));

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }

  const requestedFile = path.join(PUBLIC_DIR, req.path);
  res.sendFile(requestedFile, (err) => {
    if (err) {
      res.status(404).sendFile(path.join(PUBLIC_DIR, "404.html"), (fallbackError) => {
        if (fallbackError) {
          res.status(404).send("Page not found");
        }
      });
    }
  });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error", err);
  res.status(500).json({ message: "Internal server error" });
});

async function ensureInitialData() {
  await readJSON(dataPaths.products, []);
  await readJSON(dataPaths.orders, []);
  await readJSON(dataPaths.admins, []);
  await readJSON(dataPaths.config, { payment: DEFAULT_PAYMENT });
}

async function start() {
  try {
    await ensureInitialData();

    app.listen(PORT, () => {
      console.log(`Sauki Data Links server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();

