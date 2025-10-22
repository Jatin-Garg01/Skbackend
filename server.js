require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(cors({
  origin: [
    "https://shubhamkhunger.com",
    'http://localhost:5173', // Vite dev
    process.env.FRONTEND_ORIGIN || '' // set your deployed frontend origin
  ].filter(Boolean)
}));

// Nodemailer transporter (Gmail App Password recommended)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// Verify SMTP connection on startup
transporter.verify((err, success) => {
  if (err) {
    console.error('SMTP verify failed:', err && err.message ? err.message : err);
  } else {
    console.log('SMTP ready:', success);
  }
});

// API endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body;
  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      replyTo: email,
      to: process.env.MAIL_TO,
      subject: `New Contact Form Submission from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`,
      html: `<p><strong>Name:</strong> ${name}</p>
             <p><strong>Email:</strong> ${email}</p>
             <p><strong>Phone:</strong> ${phone}</p>
             <p><strong>Message:</strong><br>${message}</p>`
    });
    res.json({ success: true });
  } catch (err) {
    const detail = err && (err.message || err.response || err.toString());
    console.error('Nodemailer send error:', detail);
    res.status(500).json({ success: false, error: 'Email send error', detail });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});
