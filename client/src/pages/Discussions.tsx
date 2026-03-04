import { useState } from "react";
import { PageTransition } from "@/components/PageTransition";
import { useDiscussions, useCreateDiscussion, useUpvoteDiscussion } from "@/hooks/use-campus";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, ArrowUp, MessageCircle } from "lucide-react";
import { useAuthStore } from "@/hooks/use-auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Discussions() {
  const { data: discussions, isLoading } = useDiscussions();
  const createDiscussion = useCreateDiscussion();
  const upvote = useUpvoteDiscussion();
  const { user } = useAuthStore();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDiscussion.mutate({ title, content, author: user?.name || "Student" }, {
      onSuccess: () => { setTitle(""); setContent(""); }
    });
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <MessageSquare className="text-primary" /> Student Forums
          </h1>
          <p className="text-muted-foreground mt-1">Discuss campus life, academics, and more.</p>
        </div>

        <Card className="border-border/60 shadow-md bg-accent/20">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input 
                required placeholder="Start a new discussion..." 
                value={title} onChange={e => setTitle(e.target.value)}
                className="font-medium h-12 bg-background border-border shadow-sm text-lg"
              />
              <Textarea 
                required placeholder="What's on your mind?" 
                value={content} onChange={e => setContent(e.target.value)}
                className="bg-background border-border shadow-sm min-h-[100px]"
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={createDiscussion.isPending}>
                  Post Discussion
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {isLoading ? (
            <div>Loading forums...</div>
          ) : (
            discussions?.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0)).map((thread) => (
              <Card key={thread.id} className="border-border/50 hover-elevate transition-all duration-300">
                <CardContent className="p-0 flex flex-col sm:flex-row">
                  <div className="p-4 sm:p-6 sm:w-24 flex sm:flex-col items-center justify-center gap-2 bg-accent/30 border-b sm:border-b-0 sm:border-r border-border/50">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full hover:text-primary hover:bg-primary/10"
                      onClick={() => upvote.mutate(thread.id)}
                    >
                      <ArrowUp className="w-5 h-5" />
                    </Button>
                    <span className="font-bold text-lg">{thread.upvotes}</span>
                  </div>
                  <div className="p-4 sm:p-6 flex-1">
                    <h3 className="text-xl font-bold mb-2">{thread.title}</h3>
                    <p className="text-muted-foreground mb-4">{thread.content}</p>
                    
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/30">
                      <div className="flex items-center gap-2 text-sm">
                        <Avatar className="w-6 h-6">
                          <AvatarFallback className="text-[10px] bg-primary/20 text-primary font-bold">
                            {thread.author.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground/80">{thread.author}</span>
                        <span className="text-muted-foreground text-xs mx-1">•</span>
                        <span className="text-muted-foreground text-xs">
                          {thread.date && new Date(thread.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                        <MessageCircle className="w-4 h-4" /> {thread.commentsCount} Comments
                      </div>
                    </div>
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
