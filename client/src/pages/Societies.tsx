import { PageTransition } from "@/components/PageTransition";
import { useSocieties, useJoinSociety } from "@/hooks/use-campus";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Societies() {
  const { data: societies, isLoading } = useSocieties();
  const join = useJoinSociety();

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="text-primary" /> Student Societies
          </h1>
          <p className="text-muted-foreground mt-1">Find your community and get involved</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {isLoading ? (
            <div className="col-span-full">Loading societies...</div>
          ) : (
            societies?.map((society) => (
              <Card key={society.id} className="hover-elevate flex flex-col h-full border-border/60">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary">{society.category}</Badge>
                    <div className="flex items-center text-sm font-medium text-muted-foreground bg-accent px-2 py-1 rounded-md">
                      <Users className="w-3.5 h-3.5 mr-1.5" />
                      {society.memberCount}
                    </div>
                  </div>
                  <CardTitle className="text-xl">{society.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 text-muted-foreground">
                  {society.description}
                </CardContent>
                <CardFooter className="pt-4 border-t border-border/40">
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => join.mutate(society.id)}
                    disabled={join.isPending}
                  >
                    {join.isPending ? "Joining..." : "Join Society"}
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
