import * as dotenv from "dotenv";
import sgMail from "@sendgrid/mail";
import twilio from "twilio";

dotenv.config();

// Lazy getter — only instantiates when real credentials are present
const getTwilioClient = () => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !sid.startsWith("AC") || !token) return null;
  return twilio(sid, token);
};

export const sendSMS = async (to: string, message: string) => {
  const client = getTwilioClient();
  if (!client) {
    console.log(`[MOCK SMS] To: ${to} | Message: ${message}`);
    return;
  }
  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
    });
  } catch (error) {
    console.error("Twilio Error:", error);
  }
};

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!process.env.SENDGRID_API_KEY) {
    console.log(`[MOCK Email] To: ${to} | Subject: ${subject}`);
    return;
  }
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  const msg = {
    to,
    from: process.env.SENDGRID_FROM_EMAIL || "noreply@civicai.app",
    subject,
    html,
  };
  try {
    await sgMail.send(msg);
  } catch (error) {
    console.error("SendGrid Error:", error);
  }
};
