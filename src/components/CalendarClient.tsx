'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { add, format, isBefore, startOfToday } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { bookMeeting } from '@/app/actions';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { getAvailableSlots } from '@/app/actions';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
});

export function CalendarClient() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<Date[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '' },
  });

  useEffect(() => {
    if (date) {
      setIsLoadingSlots(true);
      setSelectedSlot(null);
      
      const adjustedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

      getAvailableSlots(adjustedDate)
        .then(slots => {
          setAvailableSlots(slots.map(s => new Date(s)));
          setIsLoadingSlots(false);
        })
        .catch(err => {
          console.error('Failed to fetch slots:', err);
          toast({
            variant: 'destructive',
            title: 'Error loading availability',
            description: 'Could not fetch available time slots. Please try refreshing.',
          });
          setIsLoadingSlots(false);
        });
    }
  }, [date, toast]);

  const maxBookingDate = useMemo(() => add(new Date(), { days: 21 }), []);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!selectedSlot) {
      toast({
        variant: 'destructive',
        title: 'No time slot selected.',
        description: 'Please choose an available time slot before booking.',
      });
      return;
    }
    setIsSubmitting(true);
    const result = await bookMeeting({ ...values, slot: selectedSlot });
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Success!',
        description: 'Your meeting is booked. Please check your email for the calendar invitation.',
      });
      setSelectedSlot(null);
      form.reset();
      
      if (date) {
        setIsLoadingSlots(true);
        const adjustedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        getAvailableSlots(adjustedDate).then(slots => {
          setAvailableSlots(slots.map(s => new Date(s)));
          setIsLoadingSlots(false);
        });
      }
    } else {
      toast({
        variant: 'destructive',
        title: 'Booking Failed',
        description: result.message || 'An unexpected error occurred.',
      });
    }
  }

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const today = startOfToday();

  return (
    <div className="flex flex-col md:flex-row gap-12 md:gap-8">
      <div className="flex-shrink-0 md:w-[320px] mx-auto">
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleDateSelect}
          className="rounded-md border"
          disabled={day => isBefore(day, today) || isBefore(maxBookingDate, day)}
        />
      </div>

      <div className="flex-1">
        <h3 className="text-lg font-semibold mb-4 text-center md:text-left">
          {date ? format(date, 'EEEE, MMMM d') : 'Select a date'}
        </h3>
        
        {selectedSlot ? (
          <div className='p-6 border rounded-lg'>
             <h4 className="font-semibold text-center mb-4">
              Enter your details for {format(selectedSlot, 'h:mm a')}
            </h4>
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
                <div className='flex gap-4'>
                  <Button type="button" variant="outline" onClick={() => setSelectedSlot(null)} className='w-full'>
                    Back
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className='w-full'>
                    {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {isLoadingSlots ? (
              Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
            ) : availableSlots.length > 0 ? (
              availableSlots.map(slot => (
                <Button
                  key={slot.toISOString()}
                  variant="outline"
                  onClick={() => setSelectedSlot(slot)}
                >
                  {format(slot, 'h:mm a')}
                </Button>
              ))
            ) : (
              <p className="text-muted-foreground col-span-3 text-center">No available slots for this day.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
