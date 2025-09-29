'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { handleCalendarSubmit } from '@/app/actions';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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

export function CalendarClient() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSlotToggle = (slot: string) => {
    setSelectedSlots(prev => (prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const result = await handleCalendarSubmit({ date, slots: selectedSlots });
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Success!',
        description: result.message,
      });
      setSelectedSlots([]);
    } else {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: result.message,
      });
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md border"
          disabled={day => day < new Date(new Date().setDate(new Date().getDate() - 1))}
        />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold mb-4">
          Select available time slots for {date ? date.toLocaleDateString() : 'the selected date'}
        </h3>
        {date ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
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
            <Button onClick={handleSubmit} disabled={isSubmitting || selectedSlots.length === 0}>
              {isSubmitting ? 'Submitting...' : 'Submit Availability'}
            </Button>
          </div>
        ) : (
          <p className="text-muted-foreground">Please select a day from the calendar.</p>
        )}
      </div>
    </div>
  );
}
