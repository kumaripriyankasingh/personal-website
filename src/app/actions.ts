
'use server';

import { z } from 'zod';
import { google } from 'googleapis';
import nodemailer from 'nodemailer';

export async function handleContactForm(data: unknown) {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    message: z.string().min(10),
  });

  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return { success: false, message: 'Invalid data submitted. Please check the form and try again.' };
  }

  const { name, email, message } = parsed.data;

  // Ensure environment variables are set
  const { 
    GOOGLE_OAUTH_CLIENT_ID, 
    GOOGLE_OAUTH_CLIENT_SECRET, 
    GOOGLE_OAUTH_REFRESH_TOKEN 
  } = process.env;

  if (!GOOGLE_OAUTH_CLIENT_ID || !GOOGLE_OAUTH_CLIENT_SECRET || !GOOGLE_OAUTH_REFRESH_TOKEN) {
    console.error('Email sending failed: Missing Google OAuth credentials in .env file.');
    return { success: false, message: 'Could not send message. The server is not configured for emails.' };
  }

  try {
    const oAuth2Client = new google.auth.OAuth2(
      GOOGLE_OAUTH_CLIENT_ID,
      GOOGLE_OAUTH_CLIENT_SECRET,
      'https://developers.google.com/oauthplayground' // Redirect URI
    );

    oAuth2Client.setCredentials({
      refresh_token: GOOGLE_OAUTH_REFRESH_TOKEN,
    });

    const { token } = await oAuth2Client.getAccessToken();

    if (!token) {
      throw new Error('Failed to create access token');
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: 'priyankasingh.136@gmail.com',
        clientId: GOOGLE_OAUTH_CLIENT_ID,
        clientSecret: GOOGLE_OAUTH_CLIENT_SECRET,
        refreshToken: GOOGLE_OAUTH_REFRESH_TOKEN,
        accessToken: token,
      },
    });

    const mailOptions = {
      from: `"${name}" <${email}>`, // This will show the sender's name and email
      to: 'priyankasingh.136@gmail.com',
      subject: `New Message from ${name} via your website`,
      text: `You have received a new message from your website contact form.\n\nHere are the details:\nName: ${name}\nEmail: ${email}\nMessage:\n${message}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6;">
          <h2>New Website Message</h2>
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <hr>
          <h3>Message:</h3>
          <p style="white-space: pre-wrap;">${message}</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return { success: true, message: 'Your message has been sent successfully!' };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, message: 'There was an error sending your message. Please try again later.' };
  }
}

export async function handleNewsletterSubscription(data: unknown) {
  const schema = z.object({
    email: z.string().email({ message: 'Please enter a valid email address.' }),
  });

  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return { success: false, message: parsed.error.errors[0].message };
  }

  const { email } = parsed.data;

  // In a real application, you would save this email to a database (e.g., Firestore)
  // or a newsletter service (e.g., Mailchimp, ConvertKit).
  console.log(`New newsletter subscription: ${email}`);
  
  // Simulate a delay to make it feel more real
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return { success: true, message: 'Thanks for subscribing! You\'re on the list.' };
}
