import { useState } from "react";
import { PageTransition } from "@/components/PageTransition";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalIcon } from "lucide-react";

export default function AcademicCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  // Mock events for demonstration
  const calendarEvents = [
    { date: new Date(), title: "Midterm Exams Begin", type: "academic" },
    { date: new Date(new Date().setDate(new Date().getDate() + 5)), title: "Spring Break", type: "holiday" },
    { date: new Date(new Date().setDate(new Date().getDate() + 12)), title: "Add/Drop Deadline", type: "deadline" },
  ];

  const selectedDateEvents = calendarEvents.filter(
    (e) => date && e.date.toDateString() === date.toDateString()
  );

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <CalIcon className="text-primary" /> Academic Calendar
          </h1>
          <p className="text-muted-foreground mt-1">Important dates and deadlines</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="md:col-span-2 border-border/50 shadow-sm">
            <CardContent className="p-6 flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border p-4 bg-background"
                modifiers={{
                  event: calendarEvents.map(e => e.date)
                }}
                modifiersStyles={{
                  event: { fontWeight: 'bold', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '4px' }
                }}
              />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Events on {date?.toLocaleDateString()}</h2>
            {selectedDateEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDateEvents.map((evt, i) => (
                  <Card key={i} className="border-l-4 border-l-primary shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium">{evt.title}</h3>
                        <Badge variant="outline" className="capitalize text-xs">{evt.type}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-accent/30 border-dashed">
                <CardContent className="p-8 text-center text-muted-foreground">
                  No events scheduled for this day.
                </CardContent>
              </Card>
            )}

            <div className="mt-8">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Upcoming</h3>
              <div className="space-y-3">
                {calendarEvents.map((evt, i) => (
                  <div key={i} className="flex gap-4 items-center text-sm p-2 rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="w-12 text-center shrink-0 text-primary font-bold">
                      {evt.date.getDate()}/{evt.date.getMonth() + 1}
                    </div>
                    <div>{evt.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
