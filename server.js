import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import twilio from 'twilio';

dotenv.config();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

// Twilio credentials
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER;
const OWNER_PHONE = process.env.OWNER_PHONE_NUMBER;

// Middleware
app.use(express.static(__dirname));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Contact form endpoint - sends SMS via Twilio
app.post('/api/contact', async (req, res) => {
  const { name, phone, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Only send SMS if Twilio is configured
    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE && OWNER_PHONE) {
      const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
      
      // Send SMS to owner
      await client.messages.create({
        body: `New message from ${name}\nPhone: ${phone}\n\nMessage:\n${message}`,
        from: TWILIO_PHONE,
        to: OWNER_PHONE
      });

      // Send confirmation SMS to customer
      await client.messages.create({
        body: `Hi ${name}! Thanks for contacting Avery's Landscaping. We'll get back to you soon!`,
        from: TWILIO_PHONE,
        to: phone
      });

      console.log('SMS sent successfully to', OWNER_PHONE);
    } else {
      // Fallback if Twilio not configured
      console.log('Contact form submission:', { name, phone, message });
    }

    res.json({ success: true, message: 'Thank you for reaching out! We will text you back shortly.' });
  } catch (error) {
    console.error('Error sending SMS:', error.message);
    res.status(500).json({ error: 'Failed to send message. Please try calling us at (240) 782-5632' });
  }
});

// Testimonial submission endpoint
app.post('/api/testimonial', async (req, res) => {
  const { name, email, phone, rating, message } = req.body;

  if (!name || !email || !phone || !rating || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Only send SMS if Twilio is configured
    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE && OWNER_PHONE) {
      const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
      
      const testimonialText = `⭐ NEW TESTIMONIAL SUBMISSION ⭐\n\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nRating: ${'⭐'.repeat(rating)}\n\nMessage:\n${message}\n\nReply "YES" to approve or "NO" to reject.`;

      // Send SMS to owner with testimonial details
      await client.messages.create({
        body: testimonialText,
        from: TWILIO_PHONE,
        to: OWNER_PHONE
      });

      // Send confirmation SMS to customer
      await client.messages.create({
        body: `Hi ${name}! Thank you for sharing your experience with Avery's Landscaping. We'll review and publish your testimonial soon!`,
        from: TWILIO_PHONE,
        to: phone
      });

      console.log('Testimonial SMS sent to', OWNER_PHONE);
    } else {
      console.log('Testimonial submission:', { name, email, phone, rating, message });
    }

    res.json({ success: true, message: 'Thank you! Your testimonial has been submitted for review.' });
  } catch (error) {
    console.error('Error sending testimonial SMS:', error.message);
    res.status(500).json({ error: 'Failed to submit testimonial. Please try again.' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
