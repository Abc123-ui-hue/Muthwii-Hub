/**
 * EmailService.js — Muthwii Hub
 * Simulates email dispatch with in-app toast notifications.
 * In production, replace notify() calls with real API calls to
 * SendGrid / Mailgun / AWS SES.
 */

let _notify = null;

export const initEmailService = (notifyFn) => {
  _notify = notifyFn;
};

const dispatch = (subject, body, type = 'info') => {
  if (_notify) {
    _notify(`📧 Email Sent: "${subject}" — ${body}`, type);
  }
  // Log for debugging / production hook
  console.log(`[EmailService] Subject: ${subject} | Body: ${body}`);
};

/**
 * Send application confirmation email to applicant
 */
export const sendApplicationConfirmation = (jobTitle, applicantName, applicantEmail) => {
  dispatch(
    `Application Received – ${jobTitle}`,
    `Hi ${applicantName}, your application to ${jobTitle} has been received. We'll review it and get back to you within 3–5 business days.`,
    'success'
  );
};

/**
 * Send notification to employer that a new application arrived
 */
export const sendEmployerNotification = (jobTitle, applicantName) => {
  dispatch(
    `New Applicant for ${jobTitle}`,
    `${applicantName} just applied to your listing. Log in to Muthwii Hub to review their profile.`,
    'info'
  );
};

/**
 * Send job alert email when a new job matches user preferences
 */
export const sendJobAlertEmail = (jobTitle, company) => {
  dispatch(
    `Job Alert: ${jobTitle} at ${company}`,
    `A new role matching your profile was posted on Muthwii Hub. Apply now before it closes!`,
    'info'
  );
};

/**
 * Send message notification email
 */
export const sendMessageNotificationEmail = (senderName, preview) => {
  dispatch(
    `New Message from ${senderName}`,
    `"${preview.slice(0, 60)}${preview.length > 60 ? '...' : ''}" — Reply on Muthwii Hub`,
    'info'
  );
};
