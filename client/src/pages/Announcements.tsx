import { PageTransition } from "@/components/PageTransition";
import { useAnnouncements, useMarkAnnouncementRead } from "@/hooks/use-campus";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Announcements() {
  const { data: announcements, isLoading } = useAnnouncements();
  const markRead = useMarkAnnouncementRead();

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Bell className="text-primary" /> Announcements
            </h1>
            <p className="text-muted-foreground mt-1">Stay updated with campus news</p>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-border/50"><CardContent className="p-6"><Skeleton className="h-6 w-1/3 mb-2" /><Skeleton className="h-4 w-full" /></CardContent></Card>
            ))
          ) : announcements?.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground">No announcements found.</div>
          ) : (
            announcements?.map((item) => (
              <Card key={item.id} className={`border-border/50 shadow-sm transition-all ${!item.read ? 'bg-primary/5 border-primary/20' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      {!item.read && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                      <h3 className={`text-lg font-semibold ${!item.read ? 'text-primary' : 'text-foreground'}`}>
                        {item.title}
                      </h3>
                      <Badge variant="secondary" className="bg-accent text-accent-foreground">{item.category}</Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {item.date && new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-2">{item.content}</p>
                </CardContent>
                <CardFooter className="px-6 py-3 border-t bg-muted/20 flex justify-end">
                  {!item.read ? (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => markRead.mutate(item.id)}
                      disabled={markRead.isPending}
                      className="text-primary hover:text-primary/80"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Mark as Read
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Read
                    </span>
                  )}
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageTransition>
  );
}
