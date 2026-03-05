import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, isSameDay } from "date-fns";
import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { api } from "@shared/routes";
import type { Room, RoomBooking } from "@shared/schema";
import { BuildingIcon, Users, MonitorPlay, Clock } from "lucide-react";

const bookingSchema = z.object({
    eventName: z.string().min(3, "Event name must be at least 3 characters"),
    purpose: z.string().min(5, "Please provide a brief purpose"),
    startTime: z.string(),
    endTime: z.string(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const newRoomSchema = z.object({
    name: z.string().min(3, "Room name must be at least 3 characters"),
    building: z.string().min(2, "Building name is required"),
    floor: z.coerce.number().min(0, "Floor must be a valid number"),
    capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
    type: z.string().min(2, "Room type is required"),
    features: z.string().optional(),
});
type NewRoomFormValues = z.infer<typeof newRoomSchema>;

export default function RoomBookingPage() {
    const { user } = useAuthStore();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isAddRoomDialogOpen, setIsAddRoomDialogOpen] = useState(false);

    const form = useForm<BookingFormValues>({
        resolver: zodResolver(bookingSchema),
        defaultValues: {
            eventName: "",
            purpose: "",
            startTime: "09:00",
            endTime: "10:00",
        },
    });

    const newRoomForm = useForm<NewRoomFormValues>({
        resolver: zodResolver(newRoomSchema),
        defaultValues: { name: "", building: "", floor: 0, capacity: 10, type: "Classroom", features: "" },
    });

    const { data: rooms = [], isLoading: loadingRooms } = useQuery({
        queryKey: ["rooms"],
        queryFn: async () => {
            const res = await fetch(api.rooms.list.path);
            if (!res.ok) throw new Error("Failed to fetch rooms");
            return res.json() as Promise<Room[]>;
        },
    });

    const { data: bookings = [], isLoading: loadingBookings } = useQuery({
        queryKey: ["roomBookings", selectedRoom?.id],
        queryFn: async () => {
            if (!selectedRoom) return [];
            const res = await fetch(api.rooms.bookings.path.replace(":id", selectedRoom.id.toString()));
            if (!res.ok) throw new Error("Failed to fetch bookings");
            return res.json() as Promise<RoomBooking[]>;
        },
        enabled: !!selectedRoom,
    });

    const bookMutation = useMutation({
        mutationFn: async (data: BookingFormValues) => {
            if (!selectedRoom || !user || !selectedDate) throw new Error("Missing booking details");

            // Construct proper date objects
            const startSplit = data.startTime.split(":");
            const endSplit = data.endTime.split(":");

            const startDT = new Date(selectedDate);
            startDT.setHours(parseInt(startSplit[0]), parseInt(startSplit[1]), 0, 0);

            const endDT = new Date(selectedDate);
            endDT.setHours(parseInt(endSplit[0]), parseInt(endSplit[1]), 0, 0);

            const payload = {
                roomId: selectedRoom.id,
                eventName: data.eventName,
                bookedBy: user.username,
                startTime: startDT.toISOString(),
                endTime: endDT.toISOString(),
                purpose: data.purpose,
            };

            const res = await fetch(api.roomBookings.create.path, {
                method: api.roomBookings.create.method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to book room");
            }
            return res.json();
        },
        onSuccess: () => {
            toast({ title: "Booking submitted successfully!" });
            setIsDialogOpen(false);
            form.reset();
            queryClient.invalidateQueries({ queryKey: ["roomBookings", selectedRoom?.id] });
        },
        onError: (err: any) => {
            toast({ title: "Booking failed", description: err.message, variant: "destructive" });
        },
    });

    const createRoomMutation = useMutation({
        mutationFn: async (data: NewRoomFormValues) => {
            const payload = {
                ...data,
                features: data.features ? data.features.split(',').map(s => s.trim()) : [],
            };
            const res = await fetch(api.rooms.create.path, {
                method: api.rooms.create.method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error("Failed to add room");
            return res.json();
        },
        onSuccess: () => {
            toast({ title: "Room added successfully!" });
            setIsAddRoomDialogOpen(false);
            newRoomForm.reset();
            queryClient.invalidateQueries({ queryKey: ["rooms"] });
        },
        onError: (err: any) => {
            toast({ title: "Failed to add room", description: err.message, variant: "destructive" });
        },
    });

    const onSubmit = (data: BookingFormValues) => {
        bookMutation.mutate(data);
    };

    const onNewRoomSubmit = (data: NewRoomFormValues) => createRoomMutation.mutate(data);

    const handleRoomSelect = (room: Room) => {
        setSelectedRoom(room);
    };

    // Filter bookings for the selected date
    const todaysBookings = bookings.filter((b) => selectedDate && isSameDay(new Date(b.startTime), selectedDate));

    return (
        <PageTransition>
            <div className="max-w-6xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Room Booking</h1>
                    <p className="text-muted-foreground mt-1">Reserve a campus room for your event or meeting.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Available Rooms</h2>
                            <Button size="sm" variant="outline" onClick={() => setIsAddRoomDialogOpen(true)}>Add Room</Button>
                        </div>
                        {loadingRooms ? (
                            <p>Loading rooms...</p>
                        ) : (
                            <div className="space-y-3">
                                {rooms.map((room) => (
                                    <Card
                                        key={room.id}
                                        className={`cursor-pointer transition-colors ${selectedRoom?.id === room.id ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}
                                        onClick={() => handleRoomSelect(room)}
                                    >
                                        <CardHeader className="p-4 pb-2 text-sm">
                                            <CardTitle className="text-base">{room.name}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-4 pt-0 text-sm text-muted-foreground space-y-2">
                                            <div className="flex items-center gap-2">
                                                <BuildingIcon className="w-4 h-4" /> {room.building} (Floor {room.floor})
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="w-4 h-4" /> Capacity: {room.capacity}
                                            </div>
                                            <div className="mt-2 flex flex-wrap gap-1">
                                                {room.features?.map(f => (
                                                    <Badge key={f} variant="secondary" className="text-[10px]">{f}</Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-2 space-y-6">
                        {!selectedRoom ? (
                            <div className="h-full min-h-[400px] flex items-center justify-center border rounded-lg bg-accent/30 border-dashed">
                                <p className="text-muted-foreground text-center">Select a room from the list to view availability <br /> and make a booking.</p>
                            </div>
                        ) : (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-xl">{selectedRoom.name} Schedule</CardTitle>
                                        <p className="text-sm text-muted-foreground">Select a date to view existing bookings.</p>
                                    </div>
                                    <Button onClick={() => setIsDialogOpen(true)} disabled={!selectedDate}>
                                        Book For Selected Date
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex flex-col md:flex-row gap-8">
                                    <div className="shrink-0">
                                        <Calendar
                                            mode="single"
                                            selected={selectedDate}
                                            onSelect={setSelectedDate}
                                            className="rounded-md border shadow-sm"
                                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                        />
                                    </div>

                                    <div className="flex-1 space-y-4">
                                        <h3 className="font-semibold text-sm flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            {selectedDate ? format(selectedDate, "MMMM do, yyyy") : "Select a date"}
                                        </h3>

                                        {loadingBookings ? (
                                            <p className="text-sm">Loading schedule...</p>
                                        ) : todaysBookings.length === 0 ? (
                                            <div className="p-4 rounded bg-accent/30 text-center text-sm text-muted-foreground border">
                                                No bookings for this date.
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {todaysBookings.map((b) => (
                                                    <div key={b.id} className="p-3 border rounded-md flex justify-between items-center text-sm">
                                                        <div>
                                                            <p className="font-medium">{b.eventName}</p>
                                                            <p className="text-xs text-muted-foreground">{b.purpose}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-medium">
                                                                {format(new Date(b.startTime), "HH:mm")} - {format(new Date(b.endTime), "HH:mm")}
                                                            </p>
                                                            <Badge variant={b.status === "Approved" ? "default" : b.status === "Pending" ? "outline" : "destructive"} className="mt-1 text-[10px]">
                                                                {b.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Book {selectedRoom?.name}</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <p className="text-sm text-muted-foreground mb-4 border-b pb-4">
                                Booking for: <strong className="text-foreground">{selectedDate ? format(selectedDate, "PP") : ""}</strong>
                            </p>

                            <FormField control={form.control} name="eventName" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Event/Meeting Name</FormLabel>
                                    <FormControl><Input {...field} placeholder="e.g. Computer Science Club Meet" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="startTime" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Start Time</FormLabel>
                                        <FormControl><Input type="time" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <FormField control={form.control} name="endTime" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>End Time</FormLabel>
                                        <FormControl><Input type="time" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="purpose" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Purpose</FormLabel>
                                    <FormControl><Input {...field} placeholder="Brief description of the event" /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <Button type="submit" className="w-full mt-2" disabled={bookMutation.isPending}>
                                {bookMutation.isPending ? "Submitting..." : "Submit Booking Request"}
                            </Button>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            <Dialog open={isAddRoomDialogOpen} onOpenChange={setIsAddRoomDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add a New Room</DialogTitle>
                    </DialogHeader>
                    <Form {...newRoomForm}>
                        <form onSubmit={newRoomForm.handleSubmit(onNewRoomSubmit)} className="space-y-4">
                            <FormField control={newRoomForm.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Room Name</FormLabel><FormControl><Input {...field} placeholder="e.g. Room 101" /></FormControl><FormMessage /></FormItem>
                            )} />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={newRoomForm.control} name="building" render={({ field }) => (
                                    <FormItem><FormLabel>Building</FormLabel><FormControl><Input {...field} placeholder="Main Block" /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={newRoomForm.control} name="type" render={({ field }) => (
                                    <FormItem><FormLabel>Room Type</FormLabel><FormControl><Input {...field} placeholder="Classroom" /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={newRoomForm.control} name="floor" render={({ field }) => (
                                    <FormItem><FormLabel>Floor</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={newRoomForm.control} name="capacity" render={({ field }) => (
                                    <FormItem><FormLabel>Capacity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>
                            <FormField control={newRoomForm.control} name="features" render={({ field }) => (
                                <FormItem><FormLabel>Features (comma-separated)</FormLabel><FormControl><Input {...field} placeholder="Projector, WebCam" /></FormControl><FormMessage /></FormItem>
                            )} />
                            <Button type="submit" className="w-full mt-2" disabled={createRoomMutation.isPending}>
                                {createRoomMutation.isPending ? "Adding..." : "Add Room"}
                            </Button>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </PageTransition>
    );
}
