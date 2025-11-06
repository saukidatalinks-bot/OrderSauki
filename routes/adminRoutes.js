import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { readJSON, writeJSON } from "../utils/fileHelper.js";

const DEFAULT_ADMIN = {
  username: "Abdallah2025",
  password: "AAUNangere@2003",
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function ensureDefaultAdmin(paths) {
  const admins = await readJSON(paths.admins, []);
  const existing = admins.find((admin) => admin.username === DEFAULT_ADMIN.username);
  if (!existing) {
    const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 10);
    const defaultRecord = {
      id: crypto.randomUUID(),
      username: DEFAULT_ADMIN.username,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    admins.push(defaultRecord);
    await writeJSON(paths.admins, admins);
  }
}

export function createAdminRouter(paths, { requireAdmin, issueToken, revokeToken }) {
  const router = Router();

  router.post("/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      await ensureDefaultAdmin(paths);
      const admins = await readJSON(paths.admins, []);
      const adminUser = admins.find((admin) => admin.username === username);

      if (!adminUser) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, adminUser.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = issueToken(adminUser.username);

      res.json({
        token,
        user: {
          id: adminUser.id,
          username: adminUser.username,
          createdAt: adminUser.createdAt,
        },
      });
    } catch (error) {
      console.error("Failed to login", error);
      res.status(500).json({ message: "Unable to login" });
    }
  });

  router.post("/logout", requireAdmin, (req, res) => {
    const token = req.token;
    if (token) {
      revokeToken(token);
    }
    res.json({ message: "Logged out" });
  });

  router.get("/admin/config", requireAdmin, async (_req, res) => {
    try {
      const config = await readJSON(paths.config, { payment: {} });
      res.json(config.payment || {});
    } catch (error) {
      console.error("Failed to read config", error);
      res.status(500).json({ message: "Unable to load payment settings" });
    }
  });

  router.post("/admin/config", requireAdmin, async (req, res) => {
    try {
      const { bank, accountName, accountNumber } = req.body;

      if (!bank || !accountName || !accountNumber) {
        return res.status(400).json({ message: "All payment fields are required" });
      }

      const config = await readJSON(paths.config, { payment: {} });
      config.payment = {
        bank: bank.trim(),
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
      };
      await writeJSON(paths.config, config);

      res.json({ message: "Payment settings updated", payment: config.payment });
    } catch (error) {
      console.error("Failed to update config", error);
      res.status(500).json({ message: "Unable to update payment settings" });
    }
  });

  router.post("/admin/add", requireAdmin, async (req, res) => {
    try {
      const { network, name, price, validity, enabled } = req.body;

      if (!network || !name || typeof price === "undefined" || !validity) {
        return res.status(400).json({ message: "Network, name, price, and validity are required" });
      }

      const products = await readJSON(paths.products, []);
      const id = `${slugify(network)}-${slugify(name)}-${crypto.randomUUID().slice(0, 6)}`;
      const productRecord = {
        id,
        network: network.trim(),
        name: name.trim(),
        price: Number(price),
        validity: validity.trim(),
        enabled: enabled !== false,
        createdAt: new Date().toISOString(),
      };

      products.push(productRecord);
      await writeJSON(paths.products, products);

      res.status(201).json({ message: "Product added", product: productRecord });
    } catch (error) {
      console.error("Failed to add product", error);
      res.status(500).json({ message: "Unable to add product" });
    }
  });

  router.post("/admin/update", requireAdmin, async (req, res) => {
    try {
      const { id, updates } = req.body;

      if (!id || typeof updates !== "object") {
        return res.status(400).json({ message: "Product id and updates are required" });
      }

      const products = await readJSON(paths.products, []);
      const productIndex = products.findIndex((product) => product.id === id);

      if (productIndex === -1) {
        return res.status(404).json({ message: "Product not found" });
      }

      const currentProduct = products[productIndex];
      const updatedProduct = {
        ...currentProduct,
        ...updates,
        id: currentProduct.id,
      };

      products[productIndex] = updatedProduct;
      await writeJSON(paths.products, products);

      res.json({ message: "Product updated", product: updatedProduct });
    } catch (error) {
      console.error("Failed to update product", error);
      res.status(500).json({ message: "Unable to update product" });
    }
  });

  router.post("/admin/remove", requireAdmin, async (req, res) => {
    try {
      const { id } = req.body;

      if (!id) {
        return res.status(400).json({ message: "Product id is required" });
      }

      const products = await readJSON(paths.products, []);
      const filtered = products.filter((product) => product.id !== id);

      if (filtered.length === products.length) {
        return res.status(404).json({ message: "Product not found" });
      }

      await writeJSON(paths.products, filtered);
      res.json({ message: "Product removed" });
    } catch (error) {
      console.error("Failed to remove product", error);
      res.status(500).json({ message: "Unable to remove product" });
    }
  });

  router.get("/admin/orders", requireAdmin, async (_req, res) => {
    try {
      const orders = await readJSON(paths.orders, []);
      res.json(orders);
    } catch (error) {
      console.error("Failed to load orders", error);
      res.status(500).json({ message: "Unable to load orders" });
    }
  });

  router.get("/admin/users", requireAdmin, async (_req, res) => {
    try {
      await ensureDefaultAdmin(paths);
      const admins = await readJSON(paths.admins, []);
      const safeUsers = admins.map(({ id, username, createdAt }) => ({ id, username, createdAt }));
      res.json(safeUsers);
    } catch (error) {
      console.error("Failed to load admin users", error);
      res.status(500).json({ message: "Unable to load admin users" });
    }
  });

  router.post("/admin/users", requireAdmin, async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const admins = await readJSON(paths.admins, []);
      const exists = admins.some((admin) => admin.username === username);
      if (exists) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const adminRecord = {
        id: crypto.randomUUID(),
        username,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      admins.push(adminRecord);
      await writeJSON(paths.admins, admins);

      res.status(201).json({
        message: "Admin user created",
        user: {
          id: adminRecord.id,
          username: adminRecord.username,
          createdAt: adminRecord.createdAt,
        },
      });
    } catch (error) {
      console.error("Failed to create admin user", error);
      res.status(500).json({ message: "Unable to create admin user" });
    }
  });

  router.delete("/admin/users/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      const admins = await readJSON(paths.admins, []);
      if (admins.length <= 1) {
        return res.status(400).json({ message: "At least one admin account is required" });
      }

      const filtered = admins.filter((admin) => admin.id !== id);
      if (filtered.length === admins.length) {
        return res.status(404).json({ message: "Admin user not found" });
      }

      await writeJSON(paths.admins, filtered);
      res.json({ message: "Admin user deleted" });
    } catch (error) {
      console.error("Failed to delete admin user", error);
      res.status(500).json({ message: "Unable to delete admin user" });
    }
  });

  return router;
}

