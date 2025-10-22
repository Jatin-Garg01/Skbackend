require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sgMail = require('@sendgrid/mail');

const app = express();
app.use(express.json());
app.use(cors({
  origin: [
    "https://shubhamkhunger.com",
    "http://localhost:5173",
    process.env.FRONTEND_ORIGIN || ""
  ].filter(Boolean)
}));

// ✅ SendGrid API key setup
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Log to confirm server start
console.log('Server starting...');

// ✅ API route
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  const msg = {
    to: process.env.MAIL_TO,
    from: process.env.MAIL_FROM,
    replyTo: email,
    subject: `New Contact Form Submission from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nMessage: ${message}`,
    html: `
      <h3>New Contact Form Submission</h3>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Email sent from ${email} to ${process.env.MAIL_TO}`);
    res.json({ success: true, message: 'Email sent successfully' });
  } catch (err) {
    console.error('SendGrid API send error:', err.message);
    res.status(500).json({ success: false, error: 'Email send error', detail: err.message });
  }
});

// ✅ Listen on Render port
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 API server running on port ${PORT}`));
