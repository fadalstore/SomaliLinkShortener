import { type User, type InsertUser, type BypassRequest, type InsertBypassRequest, type BypassStep } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createBypassRequest(request: InsertBypassRequest): Promise<BypassRequest>;
  getBypassRequest(id: string): Promise<BypassRequest | undefined>;
  updateBypassRequest(id: string, updates: Partial<BypassRequest>): Promise<BypassRequest | undefined>;
  deleteBypassRequest(id: string): Promise<boolean>;
  getRecentBypassRequests(limit?: number): Promise<BypassRequest[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bypassRequests: Map<string, BypassRequest>;

  constructor() {
    this.users = new Map();
    this.bypassRequests = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createBypassRequest(request: InsertBypassRequest): Promise<BypassRequest> {
    const id = randomUUID();
    const now = new Date();
    const bypassRequest: BypassRequest = {
      id,
      originalUrl: request.originalUrl,
      finalUrl: null,
      status: "pending",
      service: null,
      errorMessage: null,
      steps: null,
      createdAt: now,
      updatedAt: now,
    };
    this.bypassRequests.set(id, bypassRequest);
    return bypassRequest;
  }

  async getBypassRequest(id: string): Promise<BypassRequest | undefined> {
    return this.bypassRequests.get(id);
  }

  async updateBypassRequest(id: string, updates: Partial<BypassRequest>): Promise<BypassRequest | undefined> {
    const existing = this.bypassRequests.get(id);
    if (!existing) return undefined;

    const updated: BypassRequest = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.bypassRequests.set(id, updated);
    return updated;
  }

  async deleteBypassRequest(id: string): Promise<boolean> {
    return this.bypassRequests.delete(id);
  }

  async getRecentBypassRequests(limit = 10): Promise<BypassRequest[]> {
    const requests = Array.from(this.bypassRequests.values());
    return requests
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
