// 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 -> API Key  ------------ (sendgrid)

/**
 * Firebase Cloud Functions (v2)
 */

const { setGlobalOptions } = require("firebase-functions");
const { onRequest } = require("firebase-functions/https");
const logger = require("firebase-functions/logger");
const { defineString } = require("firebase-functions/params");

const sgMail = require("@sendgrid/mail");

// 🌱 Define secure environment parameter (NEW way)
const SENDGRID_KEY = defineString("SENDGRID_KEY");

// Global options
setGlobalOptions({ maxInstances: 10 });

/* 
 * Test email function
 * URL will be shown after deploy
 */
exports.sendTestEmail = onRequest(async (req, res) => {
  try {
    sgMail.setApiKey(SENDGRID_KEY.value());

    const msg = {
      to: "receiver@example.com",        // change this
      from: "verified@yourdomain.com",   // MUST be verified in SendGrid
      subject: "Firebase + SendGrid ✅",
      text: "SendGrid email sent successfully!",
      html: "<strong>SendGrid email sent successfully!</strong>",
    };

    await sgMail.send(msg);

    logger.info("Email sent successfully");
    res.status(200).send("Email sent ✅");

  } catch (error) {
    logger.error("SendGrid error", error);
    res.status(500).send(error.message);
  }
});
