import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Biophysical data entry table - stores raw measurements from audits
 * (energy in kWh, water in m³, food in kcal, work in hours)
 */
export const biophysicalData = mysqlTable("biophysical_data", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("audit_id").notNull(),
  dataType: mysqlEnum("data_type", ["energy", "water", "food", "waste", "work_hours"]).notNull(),
  value: int("value").notNull(),
  unit: varchar("unit", { length: 32 }).notNull(),
  source: varchar("source", { length: 255 }),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BiophysicalData = typeof biophysicalData.$inferSelect;
export type InsertBiophysicalData = typeof biophysicalData.$inferInsert;

/**
 * Audit table - represents a 30-60-90 day metabolic audit cycle
 */
export const audits = mysqlTable("audits", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("project_id").notNull(),
  userId: int("user_id").notNull(),
  phase: mysqlEnum("phase", ["baseline", "intervention", "remeasurement", "completed"]).default("baseline").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  status: mysqlEnum("status", ["active", "paused", "completed", "cancelled"]).default("active").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Audit = typeof audits.$inferSelect;
export type InsertAudit = typeof audits.$inferInsert;

/**
 * Project table - represents a city, district, or facility being audited
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  latitude: int("latitude"),
  longitude: int("longitude"),
  populationServed: int("population_served"),
  projectType: mysqlEnum("project_type", ["city", "district", "facility", "farm", "other"]).default("city").notNull(),
  status: mysqlEnum("status", ["active", "archived", "draft"]).default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Metabolic audit results - stores calculated metrics
 */
export const auditResults = mysqlTable("audit_results", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("audit_id").notNull().unique(),
  efuTotal: int("efu_total").notNull(),
  efuDelivered: int("efu_delivered").notNull(),
  ume: int("ume").notNull(),
  flr: int("flr").notNull(),
  mroi: int("mroi").notNull(),
  deltaEfu: int("delta_efu"),
  efuEInvested: int("efu_e_invested"),
  metabolicFilterLevel: mysqlEnum("metabolic_filter_level", ["L1", "L2", "L3", "excluded"]).notNull(),
  classification: mysqlEnum("classification", ["regenerative", "supportive", "parasitic"]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AuditResult = typeof auditResults.$inferSelect;
export type InsertAuditResult = typeof auditResults.$inferInsert;

/**
 * Metabolic filter classifications - stores L1, L2, L3 assessment details
 */
export const metabolicFilters = mysqlTable("metabolic_filters", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("audit_id").notNull(),
  level: mysqlEnum("level", ["L1", "L2", "L3"]).notNull(),
  assessment: text("assessment"),
  passed: int("passed").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type MetabolicFilter = typeof metabolicFilters.$inferSelect;
export type InsertMetabolicFilter = typeof metabolicFilters.$inferInsert;

/**
 * CEWS alerts - Early warning signals when thresholds are crossed
 */
export const cewsAlerts = mysqlTable("cews_alerts", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("project_id").notNull(),
  alertType: mysqlEnum("alert_type", ["ume_low", "mroi_low", "flr_high", "anomaly", "threshold_crossed"]).notNull(),
  threshold: int("threshold").notNull(),
  currentValue: int("current_value").notNull(),
  severity: mysqlEnum("severity", ["info", "warning", "critical"]).default("warning").notNull(),
  acknowledged: int("acknowledged").default(0).notNull(),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CewsAlert = typeof cewsAlerts.$inferSelect;
export type InsertCewsAlert = typeof cewsAlerts.$inferInsert;