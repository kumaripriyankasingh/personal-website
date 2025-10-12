'use server';

import { z } from 'zod';

export async function handleContactForm(data: unknown) {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    message: z.string().min(10),
  });

  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return { success: false, message: 'Invalid data' };
  }

  console.log('New contact form submission:', parsed.data);

  return { success: true, message: 'Your message has been sent!' };
}
