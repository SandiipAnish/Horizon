// functions/index.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

// Configure email transporter
// Option 1: Using Gmail SMTP (free, but requires app password)
// Option 2: Using other SMTP services (SendGrid, Mailgun, etc.)
const transporter = nodemailer.createTransport({
  service: "gmail", // Change to your email service
  auth: {
    user: functions.config().email.user, // Set via: firebase functions:config:set email.user="your-email@gmail.com"
    pass: functions.config().email.password, // Set via: firebase functions:config:set email.password="your-app-password"
  },
});

// Cloud Function to send email OTP
exports.sendEmailOTP = functions.https.onCall(async (data, context) => {
  // Verify user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "User must be authenticated"
    );
  }

  const { email, otp, firstName } = data;

  if (!email || !otp) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Email and OTP are required"
    );
  }

  const mailOptions = {
    from: `"Your App Name" <${functions.config().email.user}>`,
    to: email,
    subject: "Verify your email address",
    html: getEmailTemplate(otp, firstName),
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, message: "OTP email sent successfully" };
  } catch (error) {
    console.error("Error sending email:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to send email",
      error
    );
  }
});

function getEmailTemplate(otp, firstName) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">Email Verification</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px;">${firstName ? `Hi ${firstName},` : "Hi there,"}</p>
        <p style="font-size: 16px;">Thank you for signing up! Please verify your email address by entering the code below:</p>
        <div style="background: white; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
          <p style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #667eea; margin: 0;">${otp}</p>
        </div>
        <p style="font-size: 14px; color: #666;">This code will expire in 10 minutes.</p>
        <p style="font-size: 14px; color: #666;">If you didn't create an account, please ignore this email.</p>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
        <p>© ${new Date().getFullYear()} Your App Name. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
}

