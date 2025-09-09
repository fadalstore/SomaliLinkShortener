import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const bypassRequests = pgTable("bypass_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalUrl: text("original_url").notNull(),
  finalUrl: text("final_url"),
  status: varchar("status", { enum: ["pending", "processing", "completed", "failed"] }).notNull().default("pending"),
  service: text("service"), // ouo.io, adf.ly, etc.
  errorMessage: text("error_message"),
  steps: json("steps").$type<BypassStep[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type BypassStep = {
  step: string;
  description: string;
  progress: number;
  completed: boolean;
  timestamp: string;
};

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBypassRequestSchema = createInsertSchema(bypassRequests).pick({
  originalUrl: true,
}).extend({
  originalUrl: z.string().url("Fadlan gali URL sax ah"),
});

export const bypassStatusSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "processing", "completed", "failed"]),
  progress: z.number().min(0).max(100),
  currentStep: z.string().optional(),
  finalUrl: z.string().optional(),
  errorMessage: z.string().optional(),
  steps: z.array(z.object({
    step: z.string(),
    description: z.string(),
    progress: z.number(),
    completed: z.boolean(),
    timestamp: z.string(),
  })).optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type BypassRequest = typeof bypassRequests.$inferSelect;
export type InsertBypassRequest = z.infer<typeof insertBypassRequestSchema>;
export type BypassStatus = z.infer<typeof bypassStatusSchema>;
