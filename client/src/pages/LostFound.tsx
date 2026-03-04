import { useState } from "react";
import { PageTransition } from "@/components/PageTransition";
import { useLostFound, useCreateLostFound } from "@/hooks/use-campus";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PackageSearch, MapPin, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function LostFound() {
  const { data: items, isLoading } = useLostFound();
  const createItem = useCreateLostFound();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", type: "Lost", location: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createItem.mutate(formData, {
      onSuccess: () => {
        setOpen(false);
        setFormData({ title: "", description: "", type: "Lost", location: "" });
      }
    });
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <PackageSearch className="text-primary" /> Lost & Found
            </h1>
            <p className="text-muted-foreground mt-1">Help return items to their rightful owners</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-md hover-elevate"><Plus className="w-4 h-4 mr-2" /> Report Item</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Report an Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <Button type="button" variant={formData.type === "Lost" ? "default" : "outline"} onClick={() => setFormData({...formData, type: "Lost"})}>I Lost Something</Button>
                  <Button type="button" variant={formData.type === "Found" ? "default" : "outline"} onClick={() => setFormData({...formData, type: "Found"})}>I Found Something</Button>
                </div>
                <div className="space-y-2">
                  <Label>Item Name</Label>
                  <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Blue Hydroflask" />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Science Lib, 2nd Floor" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Provide details..." />
                </div>
                <Button type="submit" className="w-full" disabled={createItem.isPending}>Submit Report</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="Lost" className="w-full mt-8">
          <TabsList className="mb-6 grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="Lost">Lost Items</TabsTrigger>
            <TabsTrigger value="Found">Found Items</TabsTrigger>
          </TabsList>

          {["Lost", "Found"].map(type => (
            <TabsContent key={type} value={type}>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                {isLoading ? (
                  <div>Loading items...</div>
                ) : (
                  items?.filter(item => item.type === type).map((item) => (
                    <Card key={item.id} className={`overflow-hidden border-border/50 ${item.status === 'Claimed' ? 'opacity-50' : ''}`}>
                      {item.imageUrl ? (
                        <div className="h-40 bg-accent"><img src={item.imageUrl} className="w-full h-full object-cover" /></div>
                      ) : (
                        <div className="h-32 bg-accent/30 flex items-center justify-center">
                          <PackageSearch className="w-10 h-10 text-muted-foreground/30" />
                        </div>
                      )}
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-lg leading-tight">{item.title}</h3>
                          <Badge variant={item.status === 'Claimed' ? "secondary" : "default"}>{item.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.description}</p>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-foreground/80 bg-accent/50 w-fit px-2 py-1 rounded">
                          <MapPin className="w-3.5 h-3.5" /> {item.location}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </PageTransition>
  );
}
