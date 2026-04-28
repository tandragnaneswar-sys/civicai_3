import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import express from "express";
import cors from "cors";
import { analyzeImageOCR, classifyIssueWithGemini } from "./services/ai.service";
import { matchVolunteers } from "./services/matching.service";
import { sendSMS } from "./services/notification.service";

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// 1. Process Upload HTTP Endpoint
app.post("/process-upload", async (req: any, res: any) => {
  try {
    const { org_id, uploaded_by, raw_text, categoryUrl, locationHint, imageBase64 } = req.body;
    functions.logger.info("Starting AI pipeline...");

    let ocrText = "";
    if (imageBase64) {
      try {
        const imageBuffer = Buffer.from(imageBase64, "base64");
        ocrText = await analyzeImageOCR(imageBuffer);
      } catch (ocrErr) {
        functions.logger.error("OCR Failed, proceeding with raw_text if available", ocrErr);
      }
    }

    const textToAnalyze = ocrText || raw_text || "";
    if (!textToAnalyze) {
      return res.status(400).send({ error: "No text or image provided." });
    }

    const aiResult = await classifyIssueWithGemini(textToAnalyze);

    const issueData = {
      title: aiResult.summary || "Automated Alert",
      description_raw: textToAnalyze,
      description_ai_summary: aiResult.summary,
      category: categoryUrl || aiResult.category || "other",
      urgency_score: aiResult.urgency_score || 5,
      urgency_label: aiResult.urgency_label || "medium",
      status: "pending_review",
      location: locationHint ? { address_hint: locationHint } : { address_hint: aiResult.location_hint },
      source_type: uploaded_by === "public" ? "public_form" : "ocr_image",
      ocr_text: ocrText,
      ai_confidence: aiResult.confidence || 0.5,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
      org_id: org_id || "demo_org",
      created_by: uploaded_by || "anonymous",
    };

    const docRef = await db.collection("issues").add(issueData);

    res.status(200).send({ success: true, issue: { id: docRef.id, ...issueData } });
  } catch (err) {
    functions.logger.error(err);
    res.status(500).send({ error: "Server Error" });
  }
});

// 2. Public Report Endpoint
app.post("/report", async (req: any, res: any) => {
  try {
    const { category, description, location, contact_phone } = req.body;
    const reportData = {
      category,
      description,
      location,
      contact_phone: contact_phone || null,
      status: "received",
      created_at: admin.firestore.FieldValue.serverTimestamp(),
    };
    const docRef = await db.collection("public_reports").add(reportData);
    
    // Optionally send SMS to user
    if (contact_phone) {
      await sendSMS(contact_phone, `CivicAI: We have received your report (${category}). Thank you!`);
    }

    res.status(200).send({ success: true, fake_id: docRef.id });
  } catch (error) {
    functions.logger.error(error);
    res.status(500).send({ error: "Failed to submit report" });
  }
});

// Export Express App
export const api = functions.https.onRequest(app);
export const publicApi = functions.https.onRequest(app); // Keeping for legacy frontend compatibility

// 3. Trigger: On Issue Created (Match Volunteers)
export const onIssueCreated = functions.firestore
  .document("issues/{issueId}")
  .onCreate(async (snap, context) => {
    const issueId = context.params.issueId;
    const issueData = snap.data();

    if (issueData.status !== "open" && issueData.status !== "pending_review") return;

    functions.logger.info(`Matching volunteers for issue ${issueId}`);
    
    const lat = issueData.location?.lat;
    const lng = issueData.location?.lng;
    
    const matchedVolunteers = await matchVolunteers(issueId, issueData.org_id, issueData.category, lat, lng);
    
    if (matchedVolunteers.length > 0) {
      for (const vol of matchedVolunteers) {
        // Send Notification
        if (vol.phone) {
          await sendSMS(vol.phone, `CivicAI Alert: New task near you. Urgent: ${issueData.urgency_label}. Check your app.`);
        }
        
        // Log to notifications collection
        await db.collection("notifications").add({
          recipient_id: vol.user_id,
          channel: "sms",
          title: "New Task Match",
          body: `Task matched: ${issueData.category}`,
          issue_id: issueId,
          created_at: admin.firestore.FieldValue.serverTimestamp(),
          status: "sent"
        });
      }
    }
  });

// 4. Trigger: Set Custom Claims on User Registration
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  // By default, make them a volunteer or prompt for NGO assignment
  // For demo purposes, if email contains 'admin', make them ngo_admin
  const role = user.email?.includes('admin') ? 'ngo_admin' : 'volunteer';
  const org_id = "demo_org"; // Hardcoded for demo, normally would come from invite logic
  
  await admin.auth().setCustomUserClaims(user.uid, { role, org_id });
  
  // Create user doc
  await db.collection("users").doc(user.uid).set({
    email: user.email,
    display_name: user.displayName || "",
    role,
    org_id,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
  });
});
