import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const locations = [
  { name: "Main Library", type: "Academic", coords: "A4" },
  { name: "Student Union", type: "Facility", coords: "C2" },
  { name: "Science Block", type: "Academic", coords: "B3" },
  { name: "Sports Center", type: "Athletics", coords: "D5" },
  { name: "Canteen", type: "Food", coords: "C3" },
];

export default function CampusMap() {
  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Campus Map</h1>
            <p className="text-muted-foreground mt-1">Navigate your way around the campus</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search locations..." className="pl-9" />
          </div>
        </div>

        <Card className="overflow-hidden border-border/50">
          <CardContent className="p-0 relative aspect-video bg-accent/30">
            {/* abstract map mockup placeholder */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <MapPin className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-medium text-lg opacity-50">Interactive Map Visualization</p>
              <p className="text-sm opacity-40">Map tiles would load here</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <Card key={loc.name} className="hover-elevate">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{loc.name}</h3>
                  <p className="text-xs text-muted-foreground">{loc.type}</p>
                </div>
                <div className="px-2 py-1 bg-accent rounded text-xs font-semibold text-muted-foreground">
                  {loc.coords}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
