import { PageTransition } from "@/components/PageTransition";
import { useAuthStore } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Map, Calendar, Bell, Coffee, BookOpen, MessageSquare } from "lucide-react";
import { useAnnouncements, useEvents } from "@/hooks/use-campus";

const quickLinks = [
  { title: "Campus Map", icon: Map, href: "/campus-map", color: "bg-blue-100 text-blue-600" },
  { title: "Calendar", icon: Calendar, href: "/academic-calendar", color: "bg-purple-100 text-purple-600" },
  { title: "Canteen", icon: Coffee, href: "/canteen", color: "bg-orange-100 text-orange-600" },
  { title: "Library", icon: BookOpen, href: "/library", color: "bg-green-100 text-green-600" },
  { title: "Discussions", icon: MessageSquare, href: "/discussions", color: "bg-pink-100 text-pink-600" },
];

export default function Dashboard() {
  const { user } = useAuthStore();
  const { data: announcements = [] } = useAnnouncements();
  const { data: events = [] } = useEvents();

  const unreadCount = announcements.filter(a => !a.read).length;
  const upcomingEvents = events.slice(0, 3);

  return (
    <PageTransition>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-3xl p-8 border border-primary/10 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Welcome back, {user?.name?.split(' ')[0] || "Student"}! 👋
          </h1>
          <p className="mt-2 text-muted-foreground text-lg">
            You have <span className="font-semibold text-primary">{unreadCount} unread announcements</span> and <span className="font-semibold text-primary">{events.length} upcoming events</span>.
          </p>
        </div>

        {/* Quick Links Grid */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {quickLinks.map((link) => (
              <Link key={link.title} href={link.href} className="block group">
                <Card className="hover-elevate cursor-pointer border-border/60 transition-colors hover:border-primary/30 h-full">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-3">
                    <div className={`w-12 h-12 rounded-full ${link.color} flex items-center justify-center`}>
                      <link.icon className="w-6 h-6" />
                    </div>
                    <span className="font-medium text-sm">{link.title}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Two Column Layout for Feed & Events */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Recent Announcements */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Bell className="w-5 h-5 text-muted-foreground" /> Recent Announcements
              </h2>
              <Link href="/announcements" className="text-sm text-primary hover:underline font-medium">View all</Link>
            </div>
            <div className="space-y-3">
              {announcements.slice(0, 3).map((announcement) => (
                <Card key={announcement.id} className="border-border/50 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-medium text-foreground">{announcement.title}</h3>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {announcement.date ? new Date(announcement.date).toLocaleDateString() : 'Just now'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{announcement.content}</p>
                  </CardContent>
                </Card>
              ))}
              {announcements.length === 0 && (
                <div className="text-center p-8 border border-dashed rounded-xl text-muted-foreground">
                  No recent announcements
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" /> Upcoming Events
              </h2>
              <Link href="/events" className="text-sm text-primary hover:underline font-medium">View calendar</Link>
            </div>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <Card key={event.id} className="border-border/50 shadow-sm flex overflow-hidden">
                  <div className="w-2 bg-primary/80 shrink-0"></div>
                  <CardContent className="p-4 flex-1">
                    <h3 className="font-medium text-foreground">{event.title}</h3>
                    <div className="flex flex-col gap-1 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(event.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><Map className="w-3.5 h-3.5" /> {event.location}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {upcomingEvents.length === 0 && (
                <div className="text-center p-8 border border-dashed rounded-xl text-muted-foreground">
                  No upcoming events
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
