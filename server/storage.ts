import {
  type InsertUser, type User,
  type Announcement,
  type Event,
  type Achievement,
  type Society,
  type CanteenItem,
  type Book,
  type LostFoundItem, type InsertLostFoundItem,
  type Complaint, type InsertComplaint,
  type Discussion, type InsertDiscussion,
  type Room, type InsertRoom,
  type RoomBooking, type InsertRoomBooking
} from "@shared/schema";

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<User, "id">): Promise<User>;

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

  getRooms(): Promise<Room[]>;
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomBookings(roomId: number): Promise<RoomBooking[]>;
  submitBooking(booking: InsertRoomBooking): Promise<RoomBooking>;
  updateBookingStatus(id: number, status: string): Promise<RoomBooking | undefined>;
}

export class MemStorage implements IStorage {
  private users: User[] = [
    { id: 1, username: "student123", password: "password", name: "Alex Johnson" }
  ];
  private announcements: Announcement[] = [
    { id: 1, title: "Midterm Exams Schedule Released", content: "Check the portal for your updated schedule.", category: "Academic", date: new Date(), read: false },
    { id: 2, title: "Campus Network Maintenance", content: "Wi-Fi will be down from 2am to 4am this Saturday.", category: "Urgent", date: new Date(), read: false },
    { id: 3, title: "Spring Festival 2026", content: "Join us for the annual Spring Festival next week!", category: "Events", date: new Date(), read: false }
  ];
  private events: Event[] = [
    { id: 1, title: "Tech Career Fair", description: "Meet top tech companies looking for interns.", date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), location: "Main Hall", category: "Career", attendees: 120, imageUrl: null },
    { id: 2, title: "Study Group: Calculus II", description: "Peer-led study session.", date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), location: "Library Rm 204", category: "Academic", attendees: 15, imageUrl: null }
  ];
  private achievements: Achievement[] = [
    { id: 1, title: "Hackathon Winners", recipient: "Team Alpha", category: "Students", imageUrl: null, date: new Date() },
    { id: 2, title: "Research Grant Awarded", recipient: "Dr. Smith", category: "Faculty", imageUrl: null, date: new Date() },
    { id: 3, title: "Regional Champions", recipient: "Varsity Basketball", category: "Sports", imageUrl: null, date: new Date() }
  ];
  private societies: Society[] = [
    { id: 1, name: "Computer Science Club", description: "For all things code.", category: "Academic", memberCount: 250 },
    { id: 2, name: "Photography Society", description: "Capture the moment.", category: "Arts", memberCount: 85 },
    { id: 3, name: "Debate Team", description: "Argue your point effectively.", category: "Academic", memberCount: 40 }
  ];
  private canteenItems: CanteenItem[] = [
    { id: 1, name: "Avocado Toast", description: "Sourdough with smashed avocado", price: 550, category: "Breakfast", dietaryTags: ["Vegan"], available: true },
    { id: 2, name: "Chicken Caesar Wrap", description: "Grilled chicken, lettuce, dressing", price: 800, category: "Lunch", dietaryTags: [], available: true },
    { id: 3, name: "Pasta Bolognese", description: "Classic pasta", price: 950, category: "Dinner", dietaryTags: ["Vegetarian"], available: true }
  ];
  private books: Book[] = [
    { id: 1, title: "Introduction to Algorithms", author: "Thomas H. Cormen", genre: "Computer Science", available: true, dueDate: null },
    { id: 2, title: "The Design of Everyday Things", author: "Don Norman", genre: "Design", available: false, dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    { id: 3, title: "Calculus Early Transcendentals", author: "James Stewart", genre: "Mathematics", available: true, dueDate: null }
  ];
  private lostFoundItems: LostFoundItem[] = [];
  private complaints: Complaint[] = [];
  private discussions: Discussion[] = [
    { id: 1, title: "Best places to study on campus?", content: "Library is too loud sometimes. Suggestions?", author: "Student_A", upvotes: 12, commentsCount: 5, date: new Date(), isEventDiscussion: false, eventId: null },
    { id: 2, title: "Petition for later dining hall hours", content: "We need food after 10PM!", author: "Student_B", upvotes: 45, commentsCount: 15, date: new Date(), isEventDiscussion: false, eventId: null }
  ];
  private rooms: Room[] = [
    { id: 1, name: "Seminar Hall A", building: "Main Block", floor: 1, capacity: 150, type: "Seminar Hall", features: ["Projector", "AC", "Audio System"] },
    { id: 2, name: "Computer Lab 3", building: "Tech Wing", floor: 2, capacity: 60, type: "Lab", features: ["Computers", "AC", "Whiteboard"] },
    { id: 3, name: "Room 101", building: "Academic Annex", floor: 1, capacity: 40, type: "Classroom", features: ["Whiteboard"] }
  ];
  private roomBookings: RoomBooking[] = [];

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.users.find(u => u.username === username);
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const newUser: User = { id: this.users.length + 1, ...user };
    this.users.push(newUser);
    return newUser;
  }

  async getAnnouncements(): Promise<Announcement[]> { return this.announcements; }
  async markAnnouncementRead(id: number): Promise<Announcement | undefined> {
    const item = this.announcements.find(a => a.id === id);
    if (item) item.read = true;
    return item;
  }

  async getEvents(): Promise<Event[]> { return this.events; }
  async rsvpEvent(id: number): Promise<Event | undefined> {
    const item = this.events.find(e => e.id === id);
    if (item) item.attendees = (item.attendees || 0) + 1;
    return item;
  }

  async getAchievements(): Promise<Achievement[]> { return this.achievements; }

  async getSocieties(): Promise<Society[]> { return this.societies; }
  async joinSociety(id: number): Promise<Society | undefined> {
    const item = this.societies.find(s => s.id === id);
    if (item) item.memberCount = (item.memberCount || 0) + 1;
    return item;
  }

  async getCanteenItems(): Promise<CanteenItem[]> { return this.canteenItems; }

  async getBooks(): Promise<Book[]> { return this.books; }
  async borrowBook(id: number): Promise<Book | undefined> {
    const item = this.books.find(b => b.id === id);
    if (item) {
      item.available = false;
      item.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    }
    return item;
  }

  async getLostFoundItems(): Promise<LostFoundItem[]> { return this.lostFoundItems; }
  async createLostFoundItem(item: InsertLostFoundItem): Promise<LostFoundItem> {
    const newItem: LostFoundItem = {
      id: this.lostFoundItems.length + 1,
      date: new Date(),
      status: "Open",
      imageUrl: item.imageUrl || null,
      title: item.title,
      description: item.description,
      type: item.type,
      location: item.location
    };
    this.lostFoundItems.push(newItem);
    return newItem;
  }
  async claimLostFoundItem(id: number): Promise<LostFoundItem | undefined> {
    const item = this.lostFoundItems.find(i => i.id === id);
    if (item) item.status = "Claimed";
    return item;
  }

  async getComplaints(): Promise<Complaint[]> { return this.complaints; }
  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const newItem: Complaint = {
      id: this.complaints.length + 1,
      date: new Date(),
      status: "Pending",
      title: complaint.title,
      description: complaint.description,
      category: complaint.category
    };
    this.complaints.push(newItem);
    return newItem;
  }

  async getDiscussions(): Promise<Discussion[]> { return this.discussions; }
  async createDiscussion(discussion: InsertDiscussion): Promise<Discussion> {
    const newItem: Discussion = {
      id: this.discussions.length + 1,
      date: new Date(),
      upvotes: 0,
      commentsCount: 0,
      isEventDiscussion: discussion.isEventDiscussion || false,
      eventId: discussion.eventId || null,
      title: discussion.title,
      content: discussion.content,
      author: discussion.author
    };
    this.discussions.push(newItem);
    return newItem;
  }
  async upvoteDiscussion(id: number): Promise<Discussion | undefined> {
    const item = this.discussions.find(d => d.id === id);
    if (item) item.upvotes = (item.upvotes || 0) + 1;
    return item;
  }

  async getRooms(): Promise<Room[]> { return this.rooms; }
  async createRoom(room: InsertRoom): Promise<Room> {
    const newRoom: Room = {
      id: this.rooms.length + 1,
      ...room,
      features: (room.features as string[]) || null
    };
    this.rooms.push(newRoom);
    return newRoom;
  }
  async getRoomBookings(roomId: number): Promise<RoomBooking[]> {
    return this.roomBookings.filter(b => b.roomId === roomId);
  }
  async submitBooking(booking: InsertRoomBooking): Promise<RoomBooking> {
    const newBooking: RoomBooking = {
      id: this.roomBookings.length + 1,
      ...booking,
      status: "Pending" // Will be overridden or set
    };
    this.roomBookings.push(newBooking);
    return newBooking;
  }
  async updateBookingStatus(id: number, status: string): Promise<RoomBooking | undefined> {
    const item = this.roomBookings.find(b => b.id === id);
    if (item) item.status = status;
    return item;
  }
}

export const storage = new MemStorage();
