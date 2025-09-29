'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { bookMeeting } from '@/app/actions';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const timeSlots = [
  '09:00 - 09:30',
  '09:30 - 10:00',
  '10:00 - 10:30',
  '10:30 - 11:00',
  '11:00 - 11:30',
  '11:30 - 12:00',
  '14:00 - 14:30',
  '14:30 - 15:00',
  '15:00 - 15:30',
  '15:30 - 16:00',
  '16:00 - 16:30',
  '16:30 - 17:00',
];

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
});

export function CalendarClient() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const handleSlotToggle = (slot: string) => {
    setSelectedSlots(prev => (prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]));
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!date || selectedSlots.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Please select a date and at least one time slot.',
      });
      return;
    }
    setIsSubmitting(true);
    const result = await bookMeeting({ ...values, date, slots: selectedSlots });
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Success!',
        description: result.message,
      });
      setSelectedSlots([]);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: result.message,
      });
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <div className="flex flex-col gap-8 md:w-1/2">
        <div className="flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
            disabled={day => day < new Date(new Date().setDate(new Date().getDate() - 1))}
          />
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="your@email.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting || selectedSlots.length === 0}>
              {isSubmitting ? 'Booking...' : 'Book Meeting'}
            </Button>
          </form>
        </Form>
      </div>
      <div className="flex-1 md:w-1/2">
        <h3 className="text-lg font-semibold mb-4">
          Select available time slots for {date ? date.toLocaleDateString() : 'the selected date'}
        </h3>
        {date ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
              {timeSlots.map(slot => (
                <div key={slot} className="flex items-center space-x-2">
                  <Checkbox
                    id={slot}
                    checked={selectedSlots.includes(slot)}
                    onCheckedChange={() => handleSlotToggle(slot)}
                  />
                  <Label htmlFor={slot} className="text-sm font-normal cursor-pointer">
                    {slot}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">Please select a day from the calendar.</p>
        )}
      </div>
    </div>
  );
}
