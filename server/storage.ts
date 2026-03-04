import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  users, announcements, events, achievements, societies, canteenItems, books, lostFoundItems, complaints, discussions,
  type InsertUser, type User,
  type Announcement,
  type Event,
  type Achievement,
  type Society,
  type CanteenItem,
  type Book,
  type LostFoundItem, type InsertLostFoundItem,
  type Complaint, type InsertComplaint,
  type Discussion, type InsertDiscussion
} from "@shared/schema";

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  
  getAnnouncements(): Promise<Announcement[]>;
  markAnnouncementRead(id: number): Promise<Announcement | undefined>;
  
  getEvents(): Promise<Event[]>;
  rsvpEvent(id: number): Promise<Event | undefined>;
  
  getAchievements(): Promise<Achievement[]>;
  
  getSocieties(): Promise<Society[]>;
  joinSociety(id: number): Promise<Society | undefined>;
  
  getCanteenItems(): Promise<CanteenItem[]>;
  
  getBooks(): Promise<Book[]>;
  borrowBook(id: number): Promise<Book | undefined>;
  
  getLostFoundItems(): Promise<LostFoundItem[]>;
  createLostFoundItem(item: InsertLostFoundItem): Promise<LostFoundItem>;
  claimLostFoundItem(id: number): Promise<LostFoundItem | undefined>;
  
  getComplaints(): Promise<Complaint[]>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  
  getDiscussions(): Promise<Discussion[]>;
  createDiscussion(discussion: InsertDiscussion): Promise<Discussion>;
  upvoteDiscussion(id: number): Promise<Discussion | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements);
  }

  async markAnnouncementRead(id: number): Promise<Announcement | undefined> {
    const [updated] = await db.update(announcements)
      .set({ read: true })
      .where(eq(announcements.id, id))
      .returning();
    return updated;
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }

  async rsvpEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    if (!event) return undefined;
    
    const [updated] = await db.update(events)
      .set({ attendees: (event.attendees || 0) + 1 })
      .where(eq(events.id, id))
      .returning();
    return updated;
  }

  async getAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getSocieties(): Promise<Society[]> {
    return await db.select().from(societies);
  }

  async joinSociety(id: number): Promise<Society | undefined> {
    const [society] = await db.select().from(societies).where(eq(societies.id, id));
    if (!society) return undefined;

    const [updated] = await db.update(societies)
      .set({ memberCount: (society.memberCount || 0) + 1 })
      .where(eq(societies.id, id))
      .returning();
    return updated;
  }

  async getCanteenItems(): Promise<CanteenItem[]> {
    return await db.select().from(canteenItems);
  }

  async getBooks(): Promise<Book[]> {
    return await db.select().from(books);
  }

  async borrowBook(id: number): Promise<Book | undefined> {
    const [updated] = await db.update(books)
      .set({ available: false, dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) }) // 14 days
      .where(eq(books.id, id))
      .returning();
    return updated;
  }

  async getLostFoundItems(): Promise<LostFoundItem[]> {
    return await db.select().from(lostFoundItems);
  }

  async createLostFoundItem(item: InsertLostFoundItem): Promise<LostFoundItem> {
    const [created] = await db.insert(lostFoundItems).values(item).returning();
    return created;
  }

  async claimLostFoundItem(id: number): Promise<LostFoundItem | undefined> {
    const [updated] = await db.update(lostFoundItems)
      .set({ status: "Claimed" })
      .where(eq(lostFoundItems.id, id))
      .returning();
    return updated;
  }

  async getComplaints(): Promise<Complaint[]> {
    return await db.select().from(complaints);
  }

  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const [created] = await db.insert(complaints).values(complaint).returning();
    return created;
  }

  async getDiscussions(): Promise<Discussion[]> {
    return await db.select().from(discussions);
  }

  async createDiscussion(discussion: InsertDiscussion): Promise<Discussion> {
    const [created] = await db.insert(discussions).values(discussion).returning();
    return created;
  }

  async upvoteDiscussion(id: number): Promise<Discussion | undefined> {
    const [discussion] = await db.select().from(discussions).where(eq(discussions.id, id));
    if (!discussion) return undefined;

    const [updated] = await db.update(discussions)
      .set({ upvotes: (discussion.upvotes || 0) + 1 })
      .where(eq(discussions.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
