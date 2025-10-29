import {
  users,
  plans,
  orders,
  adminUsers,
  type User,
  type UpsertUser,
  type Plan,
  type InsertPlan,
  type Order,
  type InsertOrder,
} from "@shared/schema";
import * as schema from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Plan operations
  getAllPlans(): Promise<Plan[]>;
  getPlanById(id: string): Promise<Plan | undefined>;
  createPlan(plan: InsertPlan): Promise<Plan>;
  updatePlan(id: string, plan: Partial<InsertPlan>): Promise<Plan | undefined>;
  deletePlan(id: string): Promise<void>;

  // Order operations
  getAllOrders(): Promise<Array<Order & { plan: Plan }>>;
  getOrderById(id: string): Promise<(Order & { plan: Plan }) | undefined>;
  getOrderByPublicId(publicOrderId: string, customerPhone: string): Promise<(Order & { plan: Plan }) | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined>;

  // Analytics
  getAnalytics(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    ordersToday: number;
    ordersThisWeek: number;
    ordersThisMonth: number;
    conversionRate: number;
    averageOrderValue: number;
    revenueByNetwork: Array<{ network: string; revenue: number }>;
    ordersByStatus: Array<{ status: string; count: number }>;
    revenueOverTime: Array<{ date: string; revenue: number }>;
  }>;

  // Admin user operations
  createAdminUser(username: string, password: string): Promise<any>; // Placeholder for AdminUser type
  getAdminUserByUsername(username: string): Promise<any | undefined>; // Placeholder for AdminUser type
  getAllAdminUsers(): Promise<any[]>; // Placeholder for AdminUser type
  deleteAdminUser(id: string): Promise<void>;
  verifyAdminPassword(username: string, password: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Plan operations
  async getAllPlans(): Promise<Plan[]> {
    return await db.select().from(plans).orderBy(desc(plans.createdAt));
  }

  async getPlanById(id: string): Promise<Plan | undefined> {
    const [plan] = await db.select().from(plans).where(eq(plans.id, id));
    return plan;
  }

  async createPlan(plan: InsertPlan): Promise<Plan> {
    const [newPlan] = await db.insert(plans).values(plan).returning();
    return newPlan;
  }

  async updatePlan(id: string, planData: Partial<InsertPlan>): Promise<Plan | undefined> {
    const [updatedPlan] = await db
      .update(plans)
      .set({ ...planData, updatedAt: new Date() })
      .where(eq(plans.id, id))
      .returning();
    return updatedPlan;
  }

  async deletePlan(id: string): Promise<void> {
    await db.delete(plans).where(eq(plans.id, id));
  }

  // Order operations
  async getAllOrders(): Promise<Array<Order & { plan: Plan }>> {
    const result = await db
      .select()
      .from(orders)
      .leftJoin(plans, eq(orders.planId, plans.id))
      .orderBy(desc(orders.createdAt));

    return result.map((row) => ({
      ...row.orders,
      plan: row.plans!,
    }));
  }

  async getOrderById(id: string): Promise<(Order & { plan: Plan }) | undefined> {
    const result = await db
      .select()
      .from(orders)
      .leftJoin(plans, eq(orders.planId, plans.id))
      .where(eq(orders.id, id));

    if (result.length === 0) return undefined;
    return {
      ...result[0].orders,
      plan: result[0].plans!,
    };
  }

  async getOrderByPublicId(publicOrderId: string, customerPhone: string): Promise<(Order & { plan: Plan }) | undefined> {
    const result = await db
      .select()
      .from(orders)
      .leftJoin(plans, eq(orders.planId, plans.id))
      .where(
        and(
          eq(orders.publicOrderId, publicOrderId),
          eq(orders.customerPhone, customerPhone)
        )
      );

    if (result.length === 0) return undefined;
    return {
      ...result[0].orders,
      plan: result[0].plans!,
    };
  }

  async createOrder(data: InsertOrder): Promise<Order> {
    // Get plan to extract price
    const plan = await this.getPlanById(data.planId);
    if (!plan) {
      throw new Error("Plan not found");
    }

    // Extract name prefix (first 2 letters, uppercase)
    const namePrefix = data.customerName.substring(0, 2).toUpperCase().replace(/[^A-Z]/g, '');
    if (namePrefix.length < 2) {
      throw new Error("Customer name must be at least 2 characters");
    }

    // Get last 4 digits of phone number
    const phoneLast4 = data.customerPhone.slice(-4);

    // Get current minute (00-59)
    const currentMinute = new Date().getMinutes().toString().padStart(2, '0');

    // Get the price (amount)
    const amount = plan.price;

    // Create order ID: NamePrefix + Last4Digits + Minute + Amount
    const publicOrderId = `${namePrefix}${phoneLast4}${currentMinute}${amount}`;

    // Check if an order with same ID exists (same customer, same minute, same plan)
    const existingOrder = await db
      .select()
      .from(orders)
      .where(eq(orders.publicOrderId, publicOrderId));

    if (existingOrder.length > 0) {
      throw new Error("A similar order was already placed this minute. Please try again after 60 seconds.");
    }

    console.log("Creating order with publicOrderId:", publicOrderId); // Debug log

    const [order] = await db.insert(orders).values({
      ...data,
      publicOrderId,
    }).returning();

    console.log("Order created:", order); // Debug log
    return order;
  }

  async updateOrder(id: string, orderData: Partial<InsertOrder>): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...orderData, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  // Analytics
  async getAnalytics() {
    const allOrders = await db.select().from(orders);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const totalRevenue = allOrders.reduce((sum, order) => sum + order.amountPaid, 0);
    const totalOrders = allOrders.length;
    const ordersToday = allOrders.filter((o) => new Date(o.createdAt!) >= today).length;
    const ordersThisWeek = allOrders.filter((o) => new Date(o.createdAt!) >= weekAgo).length;
    const ordersThisMonth = allOrders.filter((o) => new Date(o.createdAt!) >= monthAgo).length;
    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    // Revenue by network
    const revenueByNetworkMap = new Map<string, number>();
    for (const order of allOrders) {
      const plan = await this.getPlanById(order.planId);
      if (plan) {
        revenueByNetworkMap.set(
          plan.network,
          (revenueByNetworkMap.get(plan.network) || 0) + order.amountPaid
        );
      }
    }
    const revenueByNetwork = Array.from(revenueByNetworkMap.entries()).map(([network, revenue]) => ({
      network,
      revenue,
    }));

    // Orders by status
    const ordersByStatusMap = new Map<string, number>();
    for (const order of allOrders) {
      ordersByStatusMap.set(order.status, (ordersByStatusMap.get(order.status) || 0) + 1);
    }
    const ordersByStatus = Array.from(ordersByStatusMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    // Revenue over time (last 7 days)
    const revenueOverTime: Array<{ date: string; revenue: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);
      const revenue = allOrders
        .filter((o) => {
          const orderDate = new Date(o.createdAt!);
          return orderDate >= date && orderDate < nextDate;
        })
        .reduce((sum, order) => sum + order.amountPaid, 0);

      revenueOverTime.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue,
      });
    }

    return {
      totalRevenue,
      totalOrders,
      ordersToday,
      ordersThisWeek,
      ordersThisMonth,
      conversionRate: 85.2, // Mock value
      averageOrderValue,
      revenueByNetwork,
      ordersByStatus,
      revenueOverTime,
    };
  }

  // Admin user methods
  async createAdminUser(username: string, password: string): Promise<any> {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash(password, 10);
    const [user] = await db.insert(schema.adminUsers).values({
      username,
      password: hashedPassword,
    }).returning();
    return user;
  }

  async getAdminUserByUsername(username: string): Promise<any | undefined> {
    const [user] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.username, username));
    return user;
  }

  async getAllAdminUsers(): Promise<any[]> {
    return db.select().from(schema.adminUsers);
  }

  async deleteAdminUser(id: string): Promise<void> {
    await db.delete(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  }

  async verifyAdminPassword(username: string, password: string): Promise<boolean> {
    const user = await this.getAdminUserByUsername(username);
    if (!user) return false;

    const bcrypt = await import('bcryptjs');
    return bcrypt.default.compare(password, user.password);
  }
}

export const storage = new DatabaseStorage();