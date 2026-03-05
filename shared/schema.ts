import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Users (Mock Auth) ---
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // Student ID
  password: text("password").notNull(),
  name: text("name").notNull(),
});

// --- Announcements ---
export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // Urgent, Academic, Events
  date: timestamp("date").defaultNow(),
  read: boolean("read").default(false),
});

// --- Events ---
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: timestamp("date").notNull(),
  location: text("location").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  attendees: integer("attendees").default(0),
});

// --- Achievements ---
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  recipient: text("recipient").notNull(),
  category: text("category").notNull(), // Students, Faculty, Sports, Academics
  imageUrl: text("image_url"),
  date: timestamp("date").defaultNow(),
});

// --- Societies ---
export const societies = pgTable("societies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  memberCount: integer("member_count").default(0),
  category: text("category").notNull(),
});

// --- Canteen Menu ---
export const canteenItems = pgTable("canteen_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // in cents
  category: text("category").notNull(), // Breakfast, Lunch, Dinner
  dietaryTags: jsonb("dietary_tags").$type<string[]>(), // e.g. ["Vegan", "Gluten-Free"]
  available: boolean("available").default(true),
});

// --- Library Books ---
export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  genre: text("genre").notNull(),
  available: boolean("available").default(true),
  dueDate: timestamp("due_date"),
});

// --- Lost & Found ---
export const lostFoundItems = pgTable("lost_found_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // Lost, Found
  location: text("location").notNull(),
  date: timestamp("date").defaultNow(),
  status: text("status").default("Open"), // Open, Claimed
  imageUrl: text("image_url"),
});

// --- Complaints ---
export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: text("status").default("Pending"), // Pending, In Progress, Resolved
  date: timestamp("date").defaultNow(),
});

// --- Discussions ---
export const discussions = pgTable("discussions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  author: text("author").notNull(),
  upvotes: integer("upvotes").default(0),
  commentsCount: integer("comments_count").default(0),
  date: timestamp("date").defaultNow(),
  isEventDiscussion: boolean("is_event_discussion").default(false),
  eventId: integer("event_id"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertAnnouncementSchema = createInsertSchema(announcements).omit({ id: true, date: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true, attendees: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true, date: true });
export const insertSocietySchema = createInsertSchema(societies).omit({ id: true });
export const insertCanteenItemSchema = createInsertSchema(canteenItems).omit({ id: true });
export const insertBookSchema = createInsertSchema(books).omit({ id: true });
export const insertLostFoundItemSchema = createInsertSchema(lostFoundItems).omit({ id: true, date: true });
export const insertComplaintSchema = createInsertSchema(complaints).omit({ id: true, date: true });
export const insertDiscussionSchema = createInsertSchema(discussions).omit({ id: true, date: true, upvotes: true, commentsCount: true });

// --- Rooms ---
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  building: text("building").notNull(),
  floor: integer("floor").notNull(),
  capacity: integer("capacity").notNull(),
  type: text("type").notNull(),
  features: jsonb("features").$type<string[]>(),
});

// --- Room Bookings ---
export const roomBookings = pgTable("room_bookings", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  eventName: text("event_name").notNull(),
  bookedBy: text("booked_by").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status").default("Pending"),
  purpose: text("purpose").notNull(),
});

export const insertRoomSchema = createInsertSchema(rooms).omit({ id: true });
export const insertRoomBookingSchema = createInsertSchema(roomBookings, {
  startTime: z.coerce.date(),
  endTime: z.coerce.date()
}).omit({ id: true, status: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type Society = typeof societies.$inferSelect;
export type CanteenItem = typeof canteenItems.$inferSelect;
export type Book = typeof books.$inferSelect;
export type LostFoundItem = typeof lostFoundItems.$inferSelect;
export type Complaint = typeof complaints.$inferSelect;
export type Discussion = typeof discussions.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type RoomBooking = typeof roomBookings.$inferSelect;
export type InsertRoomBooking = z.infer<typeof insertRoomBookingSchema>;
