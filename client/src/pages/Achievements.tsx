import { PageTransition } from "@/components/PageTransition";
import { useAchievements } from "@/hooks/use-campus";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Achievements() {
  const { data: achievements, isLoading } = useAchievements();

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 text-yellow-600 mb-4">
            <Trophy className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Hall of Fame</h1>
          <p className="text-muted-foreground mt-2 text-lg">Celebrating excellence across the campus</p>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="break-inside-avoid mb-6"><CardContent className="p-6"><Skeleton className="h-32 mb-4" /><Skeleton className="h-4 w-1/2" /></CardContent></Card>
            ))
          ) : (
            achievements?.map((item) => (
              <Card key={item.id} className="break-inside-avoid border-border/50 hover-elevate overflow-hidden relative group">
                {item.imageUrl && (
                  <div className="aspect-video w-full overflow-hidden">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="absolute top-4 right-4 text-yellow-500 bg-white/90 p-1.5 rounded-full shadow-sm">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <Badge variant="outline" className="mb-3 bg-accent">{item.category}</Badge>
                  <h3 className="text-xl font-bold mb-1">{item.title}</h3>
                  <p className="text-primary font-medium">{item.recipient}</p>
                  <div className="mt-4 text-xs text-muted-foreground">
                    Awarded {item.date && new Date(item.date).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageTransition>
  );
}
