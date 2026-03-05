import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import NotFound from "@/pages/not-found";
import { useAuthStore } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/AppSidebar";

// Lazy-loaded Pages (To simulate scale and adhere to rules)
import React, { Suspense } from "react";
const Login = React.lazy(() => import("@/pages/Login"));
const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const CampusMap = React.lazy(() => import("@/pages/CampusMap"));
const Transport = React.lazy(() => import("@/pages/Transport"));
const AcademicCalendar = React.lazy(() => import("@/pages/AcademicCalendar"));
const Announcements = React.lazy(() => import("@/pages/Announcements"));
const Events = React.lazy(() => import("@/pages/Events"));
const Achievements = React.lazy(() => import("@/pages/Achievements"));
const Societies = React.lazy(() => import("@/pages/Societies"));
const Canteen = React.lazy(() => import("@/pages/Canteen"));
const Library = React.lazy(() => import("@/pages/Library"));
const LostFound = React.lazy(() => import("@/pages/LostFound"));
const Complaints = React.lazy(() => import("@/pages/Complaints"));
const Discussions = React.lazy(() => import("@/pages/Discussions"));
const RoomBooking = React.lazy(() => import("@/pages/RoomBooking"));

// Auth Guard Component
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user } = useAuthStore();

  if (!user) {
    return <Redirect to="/login" />;
  }

  // Sidebar Layout for authenticated users
  return (
    <SidebarProvider style={{ "--sidebar-width": "18rem" } as React.CSSProperties}>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 w-full relative">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-card/50 backdrop-blur-sm px-6 sticky top-0 z-10 shadow-sm">
            <SidebarTrigger className="-ml-2 hover:bg-accent hover:text-accent-foreground transition-colors" />
            <div className="ml-auto flex items-center space-x-4">
              <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">Academic Year 2024</span>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto pb-10">
            <Suspense fallback={<div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>}>
              <Component />
            </Suspense>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  const { user } = useAuthStore();

  return (
    <Switch>
      <Route path="/login">
        {user ? <Redirect to="/" /> : (
          <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
            <Login />
          </Suspense>
        )}
      </Route>

      {/* Protected Routes */}
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/campus-map" component={() => <ProtectedRoute component={CampusMap} />} />
      <Route path="/transport" component={() => <ProtectedRoute component={Transport} />} />
      <Route path="/academic-calendar" component={() => <ProtectedRoute component={AcademicCalendar} />} />
      <Route path="/announcements" component={() => <ProtectedRoute component={Announcements} />} />
      <Route path="/events" component={() => <ProtectedRoute component={Events} />} />
      <Route path="/achievements" component={() => <ProtectedRoute component={Achievements} />} />
      <Route path="/societies" component={() => <ProtectedRoute component={Societies} />} />
      <Route path="/canteen" component={() => <ProtectedRoute component={Canteen} />} />
      <Route path="/library" component={() => <ProtectedRoute component={Library} />} />
      <Route path="/lost-found" component={() => <ProtectedRoute component={LostFound} />} />
      <Route path="/complaints" component={() => <ProtectedRoute component={Complaints} />} />
      <Route path="/discussions" component={() => <ProtectedRoute component={Discussions} />} />
      <Route path="/room-booking" component={() => <ProtectedRoute component={RoomBooking} />} />

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
