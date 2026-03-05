import { Link, useLocation } from "wouter";
import {
  Home, Map, Bus, Calendar, Bell, CalendarDays,
  Trophy, Users, Coffee, BookOpen, PackageSearch,
  AlertTriangle, MessageSquare, LogOut, CalendarPlus
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

const navItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Campus Map", url: "/campus-map", icon: Map },
  { title: "Transport", url: "/transport", icon: Bus },
  { title: "Calendar", url: "/academic-calendar", icon: Calendar },
  { title: "Announcements", url: "/announcements", icon: Bell },
  { title: "Events", url: "/events", icon: CalendarDays },
  { title: "Achievements", url: "/achievements", icon: Trophy },
  { title: "Societies", url: "/societies", icon: Users },
  { title: "Canteen", url: "/canteen", icon: Coffee },
  { title: "Library", url: "/library", icon: BookOpen },
  { title: "Lost & Found", url: "/lost-found", icon: PackageSearch },
  { title: "Complaints", url: "/complaints", icon: AlertTriangle },
  { title: "Discussions", url: "/discussions", icon: MessageSquare },
  { title: "Room Booking", url: "/room-booking", icon: CalendarPlus },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuthStore();

  return (
    <Sidebar className="border-r border-border bg-card">
      <SidebarContent>
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              C
            </div>
            Campus Portal
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground font-semibold px-6 mb-2">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                      <Link
                        href={item.url}
                        className={`flex items-center gap-3 px-6 py-2 transition-colors ${isActive ? "text-primary font-medium bg-primary/5" : "text-foreground hover:bg-accent"
                          }`}
                      >
                        <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold">{user?.name || "Student"}</span>
            <span className="text-xs text-muted-foreground">{user?.username || "ID: Unknown"}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
