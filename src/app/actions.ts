
'use server';

import { z } from 'zod';
import { google } from 'googleapis';
import nodemailer from 'nodemailer';

async function sendEmail({ subject, text, html }: { subject: string; text: string; html: string; }) {
  const { 
    GOOGLE_OAUTH_CLIENT_ID, 
    GOOGLE_OAUTH_CLIENT_SECRET, 
    GOOGLE_OAUTH_REFRESH_TOKEN,
    EMAIL_RECIPIENT
  } = process.env;

  const recipientEmail = EMAIL_RECIPIENT || 'priyankasingh.136@gmail.com';

  if (!GOOGLE_OAUTH_CLIENT_ID || !GOOGLE_OAUTH_CLIENT_SECRET || !GOOGLE_OAUTH_REFRESH_TOKEN) {
    console.error('Email sending failed: Missing Google OAuth credentials in .env file.');
    throw new Error('Could not send message. The server is not configured for emails.');
  }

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
      user: recipientEmail,
      clientId: GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: GOOGLE_OAUTH_CLIENT_SECRET,
      refreshToken: GOOGLE_OAUTH_REFRESH_TOKEN,
      accessToken: token,
    },
  });

  const mailOptions = {
    from: `"Your Website" <${recipientEmail}>`,
    to: recipientEmail,
    subject,
    text,
    html,
  };

  await transporter.sendMail(mailOptions);
}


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

  try {
    await sendEmail({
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
    });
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

  console.log(`New newsletter subscription: ${email}`);

  try {
    await sendEmail({
      subject: 'New Newsletter Subscription!',
      text: `You have a new subscriber to your newsletter.\n\nEmail: ${email}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6;">
          <h2>New Newsletter Subscription</h2>
          <p>A new user has subscribed to your updates.</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        </div>
      `,
    });
    return { success: true, message: 'Thanks for subscribing! You\'re on the list.' };
  } catch (error) {
    console.error('Error sending subscription notification:', error);
    // We can still return success to the user even if the notification fails
    return { success: true, message: 'Thanks for subscribing! You\'re on the list.' };
  }
}
