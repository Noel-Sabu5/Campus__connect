import { PageTransition } from "@/components/PageTransition";
import { useCanteenItems } from "@/hooks/use-campus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coffee, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Canteen() {
  const { data: items, isLoading } = useCanteenItems();

  const categories = ["Breakfast", "Lunch", "Snacks", "Beverages"];

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Canteen Menu</h1>
            <p className="text-muted-foreground mt-1">Today's fresh offerings</p>
          </div>
        </div>

        <Tabs defaultValue={categories[0]} className="w-full">
          <TabsList className="mb-6 bg-accent/50 p-1 w-full justify-start overflow-x-auto">
            {categories.map(cat => (
              <TabsTrigger key={cat} value={cat} className="px-6 data-[state=active]:bg-card shadow-sm">
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map(cat => (
            <TabsContent key={cat} value={cat} className="mt-0 outline-none">
              <div className="grid md:grid-cols-2 gap-4">
                {isLoading ? (
                  <div>Loading menu...</div>
                ) : (
                  items?.filter(item => item.category === cat).map((item) => (
                    <Card key={item.id} className={`overflow-hidden border-border/50 ${!item.available && 'opacity-60 grayscale'}`}>
                      <CardContent className="p-4 flex items-start gap-4">
                        <div className="w-20 h-20 bg-accent rounded-lg flex items-center justify-center shrink-0">
                          <Coffee className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-lg">{item.name}</h3>
                            <span className="font-bold text-primary">${(item.price / 100).toFixed(2)}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 mb-2 line-clamp-2">{item.description}</p>
                          <div className="flex flex-wrap gap-1.5 mt-auto">
                            {item.dietaryTags?.map(tag => (
                              <Badge key={tag} variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
                                {tag}
                              </Badge>
                            ))}
                            {!item.available && (
                              <Badge variant="destructive" className="text-[10px]">Sold Out</Badge>
                            )}
                          </div>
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
