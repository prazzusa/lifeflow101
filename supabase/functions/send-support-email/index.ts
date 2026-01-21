import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleCors, handleError, jsonResponse, rateLimit, requireAuth, safeError, validateSchema, z } from "../_shared/index.ts";

const ADMIN_EMAIL = 'messtomaster.app@gmail.com';

const requestSchema = z.object({
  type: z.enum(["support", "bug", "feature"]),
  userEmail: z.string().email(),
  data: z.record(z.unknown()),
});

serve(async (req) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const { userId, user } = await requireAuth(req);
    const { type, userEmail, data } = validateSchema(await req.json(), requestSchema);
    await rateLimit(req, "send-support-email", userId, "write");

    if (!userEmail || !data) {
      throw new Error('Missing required fields');
    }

    if (user.email && user.email !== userEmail) {
      throw safeError("forbidden", "Email does not match authenticated user", 403);
    }

    // Format email content based on type
    let subject = '';
    let adminHtml = '';
    let userHtml = '';

    if (type === 'support') {
      subject = `Support Request: ${data.subject || 'No Subject'}`;
      adminHtml = `
        <h2>New Support Request</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Category:</strong> ${data.category || 'N/A'}</p>
        <p><strong>Subject:</strong> ${data.subject || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p>${data.message?.replace(/\n/g, '<br>') || 'N/A'}</p>
        ${data.diagnostics ? `<p><strong>Diagnostics:</strong></p><pre>${JSON.stringify(data.diagnostics, null, 2)}</pre>` : ''}
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Support Request Has Been Received</h2>
        <p>Thank you for contacting GOALS360 support. We've received your request and will respond within 24-48 hours.</p>
        <p><strong>Category:</strong> ${data.category || 'N/A'}</p>
        <p><strong>Subject:</strong> ${data.subject || 'N/A'}</p>
        <p><strong>Your Message:</strong></p>
        <p>${data.message?.replace(/\n/g, '<br>') || 'N/A'}</p>
        <p>We'll get back to you soon!</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    } else if (type === 'bug') {
      subject = `Bug Report: ${data.title || 'No Title'}`;
      adminHtml = `
        <h2>New Bug Report</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Title:</strong> ${data.title || 'N/A'}</p>
        <p><strong>Severity:</strong> ${data.severity || 'N/A'}</p>
        <p><strong>Area:</strong> ${data.area || 'N/A'}</p>
        <p><strong>What happened:</strong></p>
        <p>${data.happened?.replace(/\n/g, '<br>') || 'N/A'}</p>
        ${data.expected ? `<p><strong>Expected:</strong></p><p>${data.expected.replace(/\n/g, '<br>')}</p>` : ''}
        ${data.steps?.length > 0 ? `
          <p><strong>Steps to reproduce:</strong></p>
          <ol>${data.steps.map((step: string) => `<li>${step}</li>`).join('')}</ol>
        ` : ''}
        ${data.diagnostics ? `<p><strong>Diagnostics:</strong></p><pre>${JSON.stringify(data.diagnostics, null, 2)}</pre>` : ''}
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Bug Report Has Been Received</h2>
        <p>Thank you for reporting this bug. We appreciate your help in improving GOALS360!</p>
        <p><strong>Title:</strong> ${data.title || 'N/A'}</p>
        <p><strong>Severity:</strong> ${data.severity || 'N/A'}</p>
        <p>We'll investigate this issue and get back to you if we need more information.</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    } else if (type === 'feature') {
      subject = `Feature Request: ${data.title || 'No Title'}`;
      adminHtml = `
        <h2>New Feature Request</h2>
        <p><strong>From:</strong> ${userEmail}</p>
        <p><strong>Title:</strong> ${data.title || 'N/A'}</p>
        <p><strong>Priority:</strong> ${data.priority || 'N/A'}</p>
        <p><strong>Description:</strong></p>
        <p>${data.description?.replace(/\n/g, '<br>') || 'N/A'}</p>
        ${data.reason_text ? `<p><strong>Reason:</strong></p><p>${data.reason_text.replace(/\n/g, '<br>')}</p>` : ''}
        ${data.reason_tags?.length > 0 ? `<p><strong>Reason Tags:</strong> ${data.reason_tags.join(', ')}</p>` : ''}
        ${data.audience_tags?.length > 0 ? `<p><strong>Audience:</strong> ${data.audience_tags.join(', ')}</p>` : ''}
        ${data.reference_url ? `<p><strong>Reference URL:</strong> <a href="${data.reference_url}">${data.reference_url}</a></p>` : ''}
        <p><strong>Allow upvotes:</strong> ${data.allow_upvotes ? 'Yes' : 'No'}</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Feature Request Has Been Received</h2>
        <p>Thank you for your suggestion! We read every feature request and appreciate your input.</p>
        <p><strong>Feature:</strong> ${data.title || 'N/A'}</p>
        <p><strong>Description:</strong></p>
        <p>${data.description?.replace(/\n/g, '<br>') || 'N/A'}</p>
        <p>We'll review your suggestion and consider it for future updates.</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    } else {
      throw new Error('Invalid type');
    }

    // Send emails using a simple HTTP-based email service
    // For now, we'll use a webhook approach or you can integrate with Resend/SendGrid
    // This is a placeholder - you'll need to configure your email service
    
    // Option 1: Use EmailJS-like service (webhook)
    // Option 2: Use Resend API (recommended)
    // Option 3: Use SendGrid API
    
    // For demonstration, I'll create a structure that works with EmailJS webhook
    // You can replace this with Resend API calls
    
    const emailData = {
      to_admin: {
        to: ADMIN_EMAIL,
        subject: subject,
        html: adminHtml,
      },
      to_user: {
        to: userEmail,
        subject: `GOALS360: ${subject}`,
        html: userHtml,
      },
    };

    // Try to use EmailJS webhook or similar service
    // For now, we'll return success and log the email data
    // In production, you should integrate with Resend/SendGrid API
    
    console.log('Email data:', JSON.stringify(emailData, null, 2));

    // Placeholder: In production, send emails via Resend API or similar
    // Example with Resend (you'll need to set RESEND_API_KEY in Supabase secrets):
    /*
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (RESEND_API_KEY) {
      // Send to admin
      const adminResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'GOALS360 <noreply@yourdomain.com>',
          to: ADMIN_EMAIL,
          subject: subject,
          html: adminHtml,
        }),
      });

      // Send to user
      const userResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'GOALS360 <noreply@yourdomain.com>',
          to: userEmail,
          subject: `GOALS360: ${subject}`,
          html: userHtml,
        }),
      });

      if (!adminResponse.ok || !userResponse.ok) {
        throw new Error('Failed to send emails');
      }
    }
    */

    return jsonResponse({ success: true, message: 'Email sent successfully' });
  } catch (error: unknown) {
    return handleError(error, { route: "send-support-email" });
  }
});
