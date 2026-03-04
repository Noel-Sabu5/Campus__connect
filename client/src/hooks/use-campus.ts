import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { 
  Announcement, Event, Achievement, Society, 
  CanteenItem, Book, LostFoundItem, Complaint, Discussion 
} from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Helper for fetching
async function fetchApi(path: string) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Error fetching ${path}`);
  return res.json();
}

// Announcements
export function useAnnouncements() {
  return useQuery<Announcement[]>({
    queryKey: [api.announcements.list.path],
    queryFn: () => fetchApi(api.announcements.list.path),
  });
}

export function useMarkAnnouncementRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.announcements.markRead.path, { id });
      const res = await fetch(url, { method: api.announcements.markRead.method });
      if (!res.ok) throw new Error("Failed to mark as read");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.announcements.list.path] });
    }
  });
}

// Events
export function useEvents() {
  return useQuery<Event[]>({
    queryKey: [api.events.list.path],
    queryFn: () => fetchApi(api.events.list.path),
  });
}

export function useRSVP() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.events.rsvp.path, { id });
      const res = await fetch(url, { method: api.events.rsvp.method });
      if (!res.ok) throw new Error("Failed to RSVP");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "RSVP Successful", description: "See you there!" });
      queryClient.invalidateQueries({ queryKey: [api.events.list.path] });
    }
  });
}

// Achievements
export function useAchievements() {
  return useQuery<Achievement[]>({
    queryKey: [api.achievements.list.path],
    queryFn: () => fetchApi(api.achievements.list.path),
  });
}

// Societies
export function useSocieties() {
  return useQuery<Society[]>({
    queryKey: [api.societies.list.path],
    queryFn: () => fetchApi(api.societies.list.path),
  });
}

export function useJoinSociety() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.societies.join.path, { id });
      const res = await fetch(url, { method: api.societies.join.method });
      if (!res.ok) throw new Error("Failed to join society");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Joined!", description: "Welcome to the society." });
      queryClient.invalidateQueries({ queryKey: [api.societies.list.path] });
    }
  });
}

// Canteen
export function useCanteenItems() {
  return useQuery<CanteenItem[]>({
    queryKey: [api.canteen.list.path],
    queryFn: () => fetchApi(api.canteen.list.path),
  });
}

// Library Books
export function useBooks() {
  return useQuery<Book[]>({
    queryKey: [api.books.list.path],
    queryFn: () => fetchApi(api.books.list.path),
  });
}

export function useBorrowBook() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.books.borrow.path, { id });
      const res = await fetch(url, { method: api.books.borrow.method });
      if (!res.ok) throw new Error("Failed to borrow book");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Book Borrowed", description: "Please pick it up from the library desk." });
      queryClient.invalidateQueries({ queryKey: [api.books.list.path] });
    }
  });
}

// Lost & Found
export function useLostFound() {
  return useQuery<LostFoundItem[]>({
    queryKey: [api.lostFound.list.path],
    queryFn: () => fetchApi(api.lostFound.list.path),
  });
}

export function useCreateLostFound() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.lostFound.create.path, {
        method: api.lostFound.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to post item");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Posted Successfully" });
      queryClient.invalidateQueries({ queryKey: [api.lostFound.list.path] });
    }
  });
}

// Complaints
export function useComplaints() {
  return useQuery<Complaint[]>({
    queryKey: [api.complaints.list.path],
    queryFn: () => fetchApi(api.complaints.list.path),
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.complaints.create.path, {
        method: api.complaints.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit complaint");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Complaint Submitted", description: "We will look into this." });
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
    }
  });
}

// Discussions
export function useDiscussions() {
  return useQuery<Discussion[]>({
    queryKey: [api.discussions.list.path],
    queryFn: () => fetchApi(api.discussions.list.path),
  });
}

export function useCreateDiscussion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.discussions.create.path, {
        method: api.discussions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to post discussion");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Discussion Posted" });
      queryClient.invalidateQueries({ queryKey: [api.discussions.list.path] });
    }
  });
}

export function useUpvoteDiscussion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.discussions.upvote.path, { id });
      const res = await fetch(url, { method: api.discussions.upvote.method });
      if (!res.ok) throw new Error("Failed to upvote");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.discussions.list.path] });
    }
  });
}
