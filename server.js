require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(cors({
  origin: [
    "https://shubhamkhunger.com",
    "http://localhost:5173",
    process.env.FRONTEND_ORIGIN || ""
  ].filter(Boolean)
}));

// ✅ SendGrid transporter configuration
const transporter = nodemailer.createTransport({
  service: 'SendGrid',
  auth: {
    user: 'apikey', // must literally be the string 'apikey'
    pass: process.env.SENDGRID_API_KEY
  }
});

// Verify connection
transporter.verify((err) => {
  if (err) console.error('SendGrid verification failed:', err.message);
  else console.log('✅ SendGrid ready to send mail from', process.env.MAIL_FROM);
});

// ✅ API route
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO,
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
      headers: {
        'X-Entity-Ref-ID': 'contact-form'
      }
    });

    res.json({ success: true, message: 'Email sent successfully' });
  } catch (err) {
    console.error('SendGrid send error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Email send error',
      detail: err.message
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 API server running on port ${PORT}`));
