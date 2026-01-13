import { supabase } from "@/integrations/supabase/client";

const ADMIN_EMAIL = "messtomaster.app@gmail.com";

interface SupportEmailData {
  type: "support" | "bug" | "feature";
  userEmail: string;
  data: any;
}

export async function sendSupportEmail({ type, userEmail, data }: SupportEmailData) {
  try {
    // Call Supabase Edge Function to send emails
    const { data: response, error } = await supabase.functions.invoke("send-support-email", {
      body: { type, userEmail, data },
    });

    if (error) throw error;
    return response;
  } catch (error) {
    console.error("Error sending support email:", error);
    throw error;
  }
}

// Format email content helper functions
export function formatSupportEmail(data: any, userEmail: string) {
  return {
    admin: {
      to: ADMIN_EMAIL,
      subject: `Support Request: ${data.subject || "No Subject"}`,
      html: `
        <h2>New Support Request</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Category:</strong> ${data.category || "N/A"}</p>
        <p><strong>Subject:</strong> ${data.subject || "N/A"}</p>
        <p><strong>Message:</strong></p>
        <p>${(data.message || "N/A").replace(/\n/g, "<br>")}</p>
        ${data.diagnostics ? `<p><strong>Diagnostics:</strong></p><pre>${JSON.stringify(data.diagnostics, null, 2)}</pre>` : ""}
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
    user: {
      to: userEmail,
      subject: `LifeFlow: Support Request Received`,
      html: `
        <h2>Your Support Request Has Been Received</h2>
        <p>Thank you for contacting LifeFlow support. We've received your request and will respond within 24-48 hours.</p>
        <p><strong>Category:</strong> ${data.category || "N/A"}</p>
        <p><strong>Subject:</strong> ${data.subject || "N/A"}</p>
        <p><strong>Your Message:</strong></p>
        <p>${(data.message || "N/A").replace(/\n/g, "<br>")}</p>
        <p>We'll get back to you soon!</p>
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
  };
}

export function formatBugEmail(data: any, userEmail: string) {
  return {
    admin: {
      to: ADMIN_EMAIL,
      subject: `Bug Report: ${data.title || "No Title"}`,
      html: `
        <h2>New Bug Report</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Title:</strong> ${data.title || "N/A"}</p>
        <p><strong>Severity:</strong> ${data.severity || "N/A"}</p>
        <p><strong>Area:</strong> ${data.area || "N/A"}</p>
        <p><strong>What happened:</strong></p>
        <p>${(data.happened || "N/A").replace(/\n/g, "<br>")}</p>
        ${data.expected ? `<p><strong>Expected:</strong></p><p>${data.expected.replace(/\n/g, "<br>")}</p>` : ""}
        ${data.steps?.length > 0 ? `
          <p><strong>Steps to reproduce:</strong></p>
          <ol>${data.steps.map((step: string) => `<li>${step || "N/A"}</li>`).join("")}</ol>
        ` : ""}
        ${data.diagnostics ? `<p><strong>Diagnostics:</strong></p><pre>${JSON.stringify(data.diagnostics, null, 2)}</pre>` : ""}
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
    user: {
      to: userEmail,
      subject: `LifeFlow: Bug Report Received`,
      html: `
        <h2>Your Bug Report Has Been Received</h2>
        <p>Thank you for reporting this bug. We appreciate your help in improving LifeFlow!</p>
        <p><strong>Title:</strong> ${data.title || "N/A"}</p>
        <p><strong>Severity:</strong> ${data.severity || "N/A"}</p>
        <p>We'll investigate this issue and get back to you if we need more information.</p>
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
  };
}

export function formatFeatureEmail(data: any, userEmail: string) {
  return {
    admin: {
      to: ADMIN_EMAIL,
      subject: `Feature Request: ${data.title || "No Title"}`,
      html: `
        <h2>New Feature Request</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Title:</strong> ${data.title || "N/A"}</p>
        <p><strong>Priority:</strong> ${data.priority || "N/A"}</p>
        <p><strong>Description:</strong></p>
        <p>${(data.description || "N/A").replace(/\n/g, "<br>")}</p>
        ${data.reason_text ? `<p><strong>Reason:</strong></p><p>${data.reason_text.replace(/\n/g, "<br>")}</p>` : ""}
        ${data.reason_tags?.length > 0 ? `<p><strong>Reason Tags:</strong> ${data.reason_tags.join(", ")}</p>` : ""}
        ${data.audience_tags?.length > 0 ? `<p><strong>Audience:</strong> ${data.audience_tags.join(", ")}</p>` : ""}
        ${data.reference_url ? `<p><strong>Reference URL:</strong> <a href="${data.reference_url}">${data.reference_url}</a></p>` : ""}
        <p><strong>Allow upvotes:</strong> ${data.allow_upvotes ? "Yes" : "No"}</p>
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
    user: {
      to: userEmail,
      subject: `LifeFlow: Feature Request Received`,
      html: `
        <h2>Your Feature Request Has Been Received</h2>
        <p>Thank you for your suggestion! We read every feature request and appreciate your input.</p>
        <p><strong>Feature:</strong> ${data.title || "N/A"}</p>
        <p><strong>Description:</strong></p>
        <p>${(data.description || "N/A").replace(/\n/g, "<br>")}</p>
        <p>We'll review your suggestion and consider it for future updates.</p>
        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
      `,
    },
  };
}
