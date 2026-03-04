import { PageTransition } from "@/components/PageTransition";
import { useEvents, useRSVP } from "@/hooks/use-campus";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Events() {
  const { data: events, isLoading } = useEvents();
  const rsvp = useRSVP();

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <CalendarDays className="text-primary" /> Campus Events
          </h1>
          <p className="text-muted-foreground mt-1">Discover and join upcoming events</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}><CardContent className="p-6"><Skeleton className="h-40 mb-4" /><Skeleton className="h-6 w-2/3" /></CardContent></Card>
            ))
          ) : events?.length === 0 ? (
            <div className="col-span-full text-center p-12 text-muted-foreground">No events found.</div>
          ) : (
            events?.map((event) => (
              <Card key={event.id} className="flex flex-col overflow-hidden hover-elevate border-border/50">
                {event.imageUrl ? (
                  <div className="h-48 overflow-hidden bg-accent">
                    <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover transition-transform hover:scale-105" />
                  </div>
                ) : (
                  <div className="h-32 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                    <CalendarDays className="w-12 h-12 text-primary/40" />
                  </div>
                )}
                
                <CardContent className="p-5 flex-1">
                  <Badge className="mb-3">{event.category}</Badge>
                  <h3 className="text-xl font-bold mb-2 line-clamp-1">{event.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>
                  
                  <div className="space-y-2 text-sm font-medium">
                    <div className="flex items-center gap-2 text-foreground/80">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-foreground/80">
                      <MapPin className="w-4 h-4 text-primary" />
                      {event.location}
                    </div>
                    <div className="flex items-center gap-2 text-foreground/80">
                      <Users className="w-4 h-4 text-primary" />
                      {event.attendees} attending
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-5 pt-0 border-t mt-auto">
                  <Button 
                    className="w-full" 
                    onClick={() => rsvp.mutate(event.id)}
                    disabled={rsvp.isPending}
                  >
                    {rsvp.isPending ? "Processing..." : "RSVP Now"}
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageTransition>
  );
}
