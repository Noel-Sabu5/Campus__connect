import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { users, announcements, events, achievements, societies, canteenItems, books, lostFoundItems, complaints, discussions } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Run seed function on startup
  seedDatabase().catch(console.error);

  // Auth (Mock)
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { username, password } = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(username);
      
      // Since it's mock auth, we just check if it exists or create it
      if (user) {
        if (user.password === password) {
          res.json({ token: `mock_token_${user.id}`, user });
        } else {
          res.status(401).json({ message: "Invalid credentials" });
        }
      } else {
        // Auto-create for demo purposes
        const [newUser] = await db.insert(users).values({
          username,
          password,
          name: "Student " + username
        }).returning();
        res.json({ token: `mock_token_${newUser.id}`, user: newUser });
      }
    } catch (e) {
      res.status(401).json({ message: "Invalid request" });
    }
  });

  // Announcements
  app.get(api.announcements.list.path, async (req, res) => {
    const data = await storage.getAnnouncements();
    res.json(data);
  });

  app.patch(api.announcements.markRead.path, async (req, res) => {
    const updated = await storage.markAnnouncementRead(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Events
  app.get(api.events.list.path, async (req, res) => {
    const data = await storage.getEvents();
    res.json(data);
  });

  app.post(api.events.rsvp.path, async (req, res) => {
    const updated = await storage.rsvpEvent(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Achievements
  app.get(api.achievements.list.path, async (req, res) => {
    const data = await storage.getAchievements();
    res.json(data);
  });

  // Societies
  app.get(api.societies.list.path, async (req, res) => {
    const data = await storage.getSocieties();
    res.json(data);
  });

  app.post(api.societies.join.path, async (req, res) => {
    const updated = await storage.joinSociety(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Canteen
  app.get(api.canteen.list.path, async (req, res) => {
    const data = await storage.getCanteenItems();
    res.json(data);
  });

  // Books
  app.get(api.books.list.path, async (req, res) => {
    const data = await storage.getBooks();
    res.json(data);
  });

  app.post(api.books.borrow.path, async (req, res) => {
    const updated = await storage.borrowBook(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Lost & Found
  app.get(api.lostFound.list.path, async (req, res) => {
    const data = await storage.getLostFoundItems();
    res.json(data);
  });

  app.post(api.lostFound.create.path, async (req, res) => {
    try {
      const input = api.lostFound.create.input.parse(req.body);
      const created = await storage.createLostFoundItem(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.post(api.lostFound.claim.path, async (req, res) => {
    const updated = await storage.claimLostFoundItem(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Complaints
  app.get(api.complaints.list.path, async (req, res) => {
    const data = await storage.getComplaints();
    res.json(data);
  });

  app.post(api.complaints.create.path, async (req, res) => {
    try {
      const input = api.complaints.create.input.parse(req.body);
      const created = await storage.createComplaint(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  // Discussions
  app.get(api.discussions.list.path, async (req, res) => {
    const data = await storage.getDiscussions();
    res.json(data);
  });

  app.post(api.discussions.create.path, async (req, res) => {
    try {
      const input = api.discussions.create.input.parse(req.body);
      const created = await storage.createDiscussion(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.post(api.discussions.upvote.path, async (req, res) => {
    const updated = await storage.upvoteDiscussion(Number(req.params.id));
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  return httpServer;
}

async function seedDatabase() {
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) return; // Already seeded
  
  console.log("Seeding database...");
  
  // Seed Users
  await db.insert(users).values({ username: "student123", password: "password", name: "Alex Johnson" });

  // Seed Announcements
  await db.insert(announcements).values([
    { title: "Midterm Exams Schedule Released", content: "Check the portal for your updated schedule.", category: "Academic" },
    { title: "Campus Network Maintenance", content: "Wi-Fi will be down from 2am to 4am this Saturday.", category: "Urgent" },
    { title: "Spring Festival 2026", content: "Join us for the annual Spring Festival next week!", category: "Events" }
  ]);

  // Seed Events
  await db.insert(events).values([
    { title: "Tech Career Fair", description: "Meet top tech companies looking for interns.", date: new Date(Date.now() + 7*24*60*60*1000), location: "Main Hall", category: "Career", attendees: 120 },
    { title: "Study Group: Calculus II", description: "Peer-led study session.", date: new Date(Date.now() + 2*24*60*60*1000), location: "Library Rm 204", category: "Academic", attendees: 15 }
  ]);

  // Seed Achievements
  await db.insert(achievements).values([
    { title: "Hackathon Winners", recipient: "Team Alpha", category: "Students" },
    { title: "Research Grant Awarded", recipient: "Dr. Smith", category: "Faculty" },
    { title: "Regional Champions", recipient: "Varsity Basketball", category: "Sports" }
  ]);

  // Seed Societies
  await db.insert(societies).values([
    { name: "Computer Science Club", description: "For all things code.", category: "Academic", memberCount: 250 },
    { name: "Photography Society", description: "Capture the moment.", category: "Arts", memberCount: 85 },
    { name: "Debate Team", description: "Argue your point effectively.", category: "Academic", memberCount: 40 }
  ]);

  // Seed Canteen
  await db.insert(canteenItems).values([
    { name: "Avocado Toast", description: "Sourdough with smashed avocado", price: 550, category: "Breakfast", dietaryTags: ["Vegan"] },
    { name: "Chicken Caesar Wrap", description: "Grilled chicken, lettuce, dressing", price: 800, category: "Lunch", dietaryTags: [] },
    { name: "Pasta Bolognese", description: "Classic pasta", price: 950, category: "Dinner", dietaryTags: ["Vegetarian"] }
  ]);

  // Seed Books
  await db.insert(books).values([
    { title: "Introduction to Algorithms", author: "Thomas H. Cormen", genre: "Computer Science", available: true },
    { title: "The Design of Everyday Things", author: "Don Norman", genre: "Design", available: false, dueDate: new Date(Date.now() + 3*24*60*60*1000) },
    { title: "Calculus Early Transcendentals", author: "James Stewart", genre: "Mathematics", available: true }
  ]);

  // Seed Discussions
  await db.insert(discussions).values([
    { title: "Best places to study on campus?", content: "Library is too loud sometimes. Suggestions?", author: "Student_A", upvotes: 12, commentsCount: 5 },
    { title: "Petition for later dining hall hours", content: "We need food after 10PM!", author: "Student_B", upvotes: 45, commentsCount: 15 }
  ]);
  
  console.log("Seeding complete.");
}
