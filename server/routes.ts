import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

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
        const newUser = await storage.createUser({
          username,
          password,
          name: "Student " + username
        });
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

  // Rooms
  app.get(api.rooms.list.path, async (req, res) => {
    const data = await storage.getRooms();
    res.json(data);
  });

  app.post(api.rooms.create.path, async (req, res) => {
    try {
      const input = api.rooms.create.input.parse(req.body);
      const created = await storage.createRoom(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.get(api.rooms.bookings.path, async (req, res) => {
    const data = await storage.getRoomBookings(Number(req.params.id));
    res.json(data);
  });

  // Room Bookings
  app.post(api.roomBookings.create.path, async (req, res) => {
    try {
      const input = api.roomBookings.create.input.parse(req.body);

      // Basic overlap check
      const existingBookings = await storage.getRoomBookings(input.roomId);
      const start = new Date(input.startTime).getTime();
      const end = new Date(input.endTime).getTime();

      const hasConflict = existingBookings.some(b => {
        if (b.status === "Rejected") return false;
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return (start < bEnd && end > bStart);
      });

      if (hasConflict) {
        return res.status(409).json({ message: "Room is already booked for this time." });
      }

      const created = await storage.submitBooking(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.patch(api.roomBookings.updateStatus.path, async (req, res) => {
    try {
      const { status } = api.roomBookings.updateStatus.input.parse(req.body);
      const updated = await storage.updateBookingStatus(Number(req.params.id), status);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  return httpServer;
}
