import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bus, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const routes = [
  { id: "A1", name: "Campus Loop", status: "On Time", next: "5 min", stops: ["Main Gate", "Library", "Dorms"] },
  { id: "B2", name: "City Center Express", status: "Delayed", next: "15 min", stops: ["Student Union", "Metro Station"] },
  { id: "C3", name: "Science Park", status: "On Time", next: "2 min", stops: ["North Gate", "Labs", "Tech Hub"] },
];

export default function Transport() {
  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Bus className="text-primary" /> Live Transport
          </h1>
          <p className="text-muted-foreground mt-1">Track campus shuttles in real-time</p>
        </div>

        {/* Live Map Mockup */}
        <Card className="overflow-hidden border-border/50">
          <CardContent className="p-0 relative h-64 bg-accent/30 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <Bus className="w-12 h-12 mb-2 opacity-20 mx-auto" />
              <p className="opacity-50 font-medium">Live Tracking Map</p>
            </div>
          </CardContent>
        </Card>

        <h2 className="text-xl font-semibold mt-8 mb-4">Active Routes</h2>
        <div className="grid gap-4">
          {routes.map((route) => (
            <Card key={route.id} className="hover-elevate">
              <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                    {route.id}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{route.name}</h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{route.stops.join(" → ")}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 md:flex-col md:items-end">
                  <Badge variant={route.status === "On Time" ? "default" : "destructive"}>
                    {route.status}
                  </Badge>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    {route.next}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
