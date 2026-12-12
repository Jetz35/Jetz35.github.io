import { sqliteTable, integer, text, unique, index } from "drizzle-orm/sqlite-core";

export const rooms = sqliteTable("rooms", {
  id: text().primaryKey(),
  host: text().notNull(),
  capacity: integer().notNull(),
  groups: integer().notNull(),
  expires: integer().notNull(),
}, t => [index("expiry").on(t.expires)]);

export const players = sqliteTable("players", {
  id: integer().primaryKey(),
  room: text().notNull().references(() => rooms.id, { onDelete: "cascade" }),
  token: text().notNull(),
  name: text().notNull(),
  team: integer().notNull(),
  moves: integer().notNull().default(0),
}, t => [unique().on(t.room,t.token), unique().on(t.room,t.name)]);
