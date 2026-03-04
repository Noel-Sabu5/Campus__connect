import { useState } from "react";
import { PageTransition } from "@/components/PageTransition";
import { useComplaints, useCreateComplaint } from "@/hooks/use-campus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Complaints() {
  const { data: complaints, isLoading } = useComplaints();
  const createComplaint = useCreateComplaint();
  const [formData, setFormData] = useState({ title: "", description: "", category: "Infrastructure" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createComplaint.mutate(formData, {
      onSuccess: () => setFormData({ title: "", description: "", category: "Infrastructure" })
    });
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'In Progress': return <Clock className="w-4 h-4 text-blue-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5 lg:col-span-4 space-y-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <AlertTriangle className="text-primary" /> Help Desk
            </h1>
            <p className="text-muted-foreground mt-1">Submit issues or maintenance requests</p>
          </div>

          <Card className="border-border/50 shadow-md">
            <CardHeader className="bg-accent/30 border-b pb-4">
              <CardTitle className="text-lg">Submit New Report</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                      <SelectItem value="IT/Wi-Fi">IT & Wi-Fi</SelectItem>
                      <SelectItem value="Cleanliness">Cleanliness</SelectItem>
                      <SelectItem value="Academics">Academics</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Brief summary" />
                </div>
                <div className="space-y-2">
                  <Label>Details</Label>
                  <Textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the issue in detail..." rows={4} />
                </div>
                <Button type="submit" className="w-full shadow-sm" disabled={createComplaint.isPending}>
                  {createComplaint.isPending ? "Submitting..." : "Submit Ticket"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-7 lg:col-span-8">
          <h2 className="text-xl font-semibold mb-4">Recent Reports</h2>
          <div className="space-y-4">
            {isLoading ? (
              <div>Loading reports...</div>
            ) : (
              complaints?.map((comp) => (
                <Card key={comp.id} className="border-border/50 hover:border-border transition-colors">
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="bg-accent font-medium">{comp.category}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {comp.date && new Date(comp.date).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="font-bold text-lg">{comp.title}</h3>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/50 border text-sm font-medium whitespace-nowrap">
                        {getStatusIcon(comp.status || 'Pending')}
                        {comp.status}
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm mt-3">{comp.description}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
