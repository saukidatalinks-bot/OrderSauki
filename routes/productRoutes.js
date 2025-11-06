import { Router } from "express";
import crypto from "crypto";
import { readJSON, writeJSON } from "../utils/fileHelper.js";

const PHONE_REGEX = /^0[789]\d{9}$/;

const DEFAULT_PAYMENT = {
  bank: "Opay",
  accountName: "Abdullahi Adam Usman",
  accountNumber: "8164135836",
};

export function createProductRouter(paths) {
  const router = Router();

  router.get("/products", async (req, res) => {
    try {
      const includeDisabled = req.query.includeDisabled === "true";
      const products = await readJSON(paths.products, []);
      const result = includeDisabled
        ? products
        : products.filter((product) => product.enabled !== false);
      res.json(result);
    } catch (error) {
      console.error("Failed to load products", error);
      res.status(500).json({ message: "Unable to fetch products" });
    }
  });

  router.get("/payment", async (_req, res) => {
    try {
      const config = await readJSON(paths.config, { payment: DEFAULT_PAYMENT });
      res.json(config.payment || DEFAULT_PAYMENT);
    } catch (error) {
      console.error("Failed to load payment config", error);
      res.status(500).json({ message: "Unable to fetch payment details" });
    }
  });

  router.post("/orders", async (req, res) => {
    try {
      const { name, phoneNumber, productId, productName, price } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }

      if (!phoneNumber || !PHONE_REGEX.test(phoneNumber)) {
        return res.status(400).json({ message: "Phone number must be 11 digits and start with 07, 08, or 09" });
      }

      const products = await readJSON(paths.products, []);
      let selectedProduct = products.find((product) => product.id === productId);

      if (!selectedProduct && productName) {
        selectedProduct = products.find((product) => product.name === productName);
      }

      if (!selectedProduct) {
        selectedProduct = {
          id: productId || crypto.randomUUID(),
          name: productName || "Unknown Plan",
          price: Number(price) || 0,
          network: "Unknown",
        };
      }

      const orderRecord = {
        id: crypto.randomUUID(),
        reference: `SDL-${Date.now()}`,
        name: name.trim(),
        phoneNumber,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        price: Number(selectedProduct.price ?? price ?? 0),
        createdAt: new Date().toISOString(),
        status: "pending",
      };

      const orders = await readJSON(paths.orders, []);
      orders.push(orderRecord);
      await writeJSON(paths.orders, orders);

      res.status(201).json({
        message: "Order recorded",
        order: {
          id: orderRecord.id,
          reference: orderRecord.reference,
          createdAt: orderRecord.createdAt,
        },
      });
    } catch (error) {
      console.error("Failed to record order", error);
      res.status(500).json({ message: "Unable to record order" });
    }
  });

  return router;
}

