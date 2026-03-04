import { PageTransition } from "@/components/PageTransition";
import { useBooks, useBorrowBook } from "@/hooks/use-campus";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen, Search, BookMarked } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Library() {
  const { data: books, isLoading } = useBooks();
  const borrow = useBorrowBook();

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between gap-6 md:items-end bg-gradient-to-r from-blue-50 to-transparent p-8 rounded-3xl border border-blue-100">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 text-blue-900">
              <BookOpen className="text-blue-600" /> Digital Library
            </h1>
            <p className="text-blue-700/80 mt-2 text-lg">Search and borrow resources instantly</p>
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search titles, authors, genres..." className="pl-9 h-12 bg-white/80 backdrop-blur-sm border-blue-200 focus-visible:ring-blue-500" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {isLoading ? (
            <div>Loading catalog...</div>
          ) : (
            books?.map((book) => (
              <Card key={book.id} className="flex flex-col h-full hover-elevate border-border/60 overflow-hidden group">
                <div className="h-48 bg-accent/40 flex flex-col items-center justify-center p-6 border-b border-border/30 group-hover:bg-accent/60 transition-colors">
                  <BookMarked className="w-16 h-16 text-muted-foreground/30 mb-4" />
                  <Badge variant="outline" className="bg-card shadow-sm">{book.genre}</Badge>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col text-center items-center">
                  <h3 className="font-bold text-lg leading-tight mb-1">{book.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{book.author}</p>
                  
                  <div className="mt-auto pt-4 w-full">
                    {book.available ? (
                      <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full block w-full">Available</span>
                    ) : (
                      <span className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full block w-full">
                        Due: {book.dueDate ? new Date(book.dueDate).toLocaleDateString() : 'Checked out'}
                      </span>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button 
                    className="w-full shadow-sm" 
                    variant={book.available ? "default" : "secondary"}
                    disabled={!book.available || borrow.isPending}
                    onClick={() => borrow.mutate(book.id)}
                  >
                    {book.available ? "Borrow Resource" : "Join Waitlist"}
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
