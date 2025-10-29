
import { db } from "./db";
import { adminUsers } from "@shared/schema";
import bcrypt from "bcryptjs";

async function initAdmin() {
  const username = "aaunangere@gmail.com";
  const password = "AAUNangere@2003";
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    await db.insert(adminUsers).values({
      username,
      password: hashedPassword,
    });
    console.log("Admin user created successfully!");
  } catch (error) {
    console.error("Error creating admin user:", error);
  }
  
  process.exit(0);
}

initAdmin();
