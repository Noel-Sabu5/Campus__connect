import { z } from 'zod';
import {
  insertUserSchema, users,
  insertAnnouncementSchema, announcements,
  insertEventSchema, events,
  insertAchievementSchema, achievements,
  insertSocietySchema, societies,
  insertCanteenItemSchema, canteenItems,
  insertBookSchema, books,
  insertLostFoundItemSchema, lostFoundItems,
  insertComplaintSchema, complaints,
  insertDiscussionSchema, discussions,
  insertRoomSchema, rooms,
  insertRoomBookingSchema, roomBookings
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.object({
          token: z.string(),
          user: z.custom<typeof users.$inferSelect>(),
        }),
        401: errorSchemas.internal,
      }
    }
  },
  announcements: {
    list: {
      method: 'GET' as const,
      path: '/api/announcements' as const,
      responses: {
        200: z.array(z.custom<typeof announcements.$inferSelect>()),
      }
    },
    markRead: {
      method: 'PATCH' as const,
      path: '/api/announcements/:id/read' as const,
      responses: {
        200: z.custom<typeof announcements.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events' as const,
      responses: {
        200: z.array(z.custom<typeof events.$inferSelect>()),
      }
    },
    rsvp: {
      method: 'POST' as const,
      path: '/api/events/:id/rsvp' as const,
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  achievements: {
    list: {
      method: 'GET' as const,
      path: '/api/achievements' as const,
      responses: {
        200: z.array(z.custom<typeof achievements.$inferSelect>()),
      }
    }
  },
  societies: {
    list: {
      method: 'GET' as const,
      path: '/api/societies' as const,
      responses: {
        200: z.array(z.custom<typeof societies.$inferSelect>()),
      }
    },
    join: {
      method: 'POST' as const,
      path: '/api/societies/:id/join' as const,
      responses: {
        200: z.custom<typeof societies.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  canteen: {
    list: {
      method: 'GET' as const,
      path: '/api/canteen' as const,
      responses: {
        200: z.array(z.custom<typeof canteenItems.$inferSelect>()),
      }
    }
  },
  books: {
    list: {
      method: 'GET' as const,
      path: '/api/books' as const,
      responses: {
        200: z.array(z.custom<typeof books.$inferSelect>()),
      }
    },
    borrow: {
      method: 'POST' as const,
      path: '/api/books/:id/borrow' as const,
      responses: {
        200: z.custom<typeof books.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  lostFound: {
    list: {
      method: 'GET' as const,
      path: '/api/lost-found' as const,
      responses: {
        200: z.array(z.custom<typeof lostFoundItems.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/lost-found' as const,
      input: insertLostFoundItemSchema,
      responses: {
        201: z.custom<typeof lostFoundItems.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    claim: {
      method: 'POST' as const,
      path: '/api/lost-found/:id/claim' as const,
      responses: {
        200: z.custom<typeof lostFoundItems.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  complaints: {
    list: {
      method: 'GET' as const,
      path: '/api/complaints' as const,
      responses: {
        200: z.array(z.custom<typeof complaints.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/complaints' as const,
      input: insertComplaintSchema,
      responses: {
        201: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  discussions: {
    list: {
      method: 'GET' as const,
      path: '/api/discussions' as const,
      responses: {
        200: z.array(z.custom<typeof discussions.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/discussions' as const,
      input: insertDiscussionSchema,
      responses: {
        201: z.custom<typeof discussions.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    upvote: {
      method: 'POST' as const,
      path: '/api/discussions/:id/upvote' as const,
      responses: {
        200: z.custom<typeof discussions.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  rooms: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms' as const,
      responses: {
        200: z.array(z.custom<typeof rooms.$inferSelect>()),
      }
    },
    bookings: {
      method: 'GET' as const,
      path: '/api/rooms/:id/bookings' as const,
      responses: {
        200: z.array(z.custom<typeof roomBookings.$inferSelect>()),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/rooms' as const,
      input: insertRoomSchema,
      responses: {
        201: z.custom<typeof rooms.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  roomBookings: {
    create: {
      method: 'POST' as const,
      path: '/api/room-bookings' as const,
      input: insertRoomBookingSchema,
      responses: {
        201: z.custom<typeof roomBookings.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.validation, // Conflict
      }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/room-bookings/:id/status' as const,
      input: z.object({ status: z.enum(['Pending', 'Approved', 'Rejected']) }),
      responses: {
        200: z.custom<typeof roomBookings.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
