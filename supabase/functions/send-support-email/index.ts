import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ADMIN_EMAIL = 'messtomaster.app@gmail.com';

// Input validation helpers
const sanitizeString = (input: unknown, maxLength: number = 1000): string => {
  if (typeof input !== 'string') return '';
  // Remove potentially dangerous characters and limit length
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLength)
    .trim();
};

const validateEmail = (email: unknown): string | null => {
  if (typeof email !== 'string') return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const sanitized = email.trim().toLowerCase().slice(0, 255);
  return emailRegex.test(sanitized) ? sanitized : null;
};

const escapeHtml = (unsafe: string): string => {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnon = Deno.env.get("SUPABASE_ANON_KEY");
    
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error("Server configuration error");
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: authHeader } },
    });

    // Validate user is authenticated
    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { type, userEmail, data } = await req.json();

    // Validate and sanitize inputs
    const validatedEmail = validateEmail(userEmail);
    if (!validatedEmail) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid email address' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!data || typeof data !== 'object') {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const validTypes = ['support', 'bug', 'feature'];
    if (!validTypes.includes(type)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid request type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Format email content based on type with sanitized inputs
    let subject = '';
    let adminHtml = '';
    let userHtml = '';

    if (type === 'support') {
      const category = sanitizeString(data.category, 50);
      const subjectText = sanitizeString(data.subject, 100);
      const message = sanitizeString(data.message, 2000);
      
      subject = `Support Request: ${escapeHtml(subjectText) || 'No Subject'}`;
      adminHtml = `
        <h2>New Support Request</h2>
        <p><strong>From:</strong> ${escapeHtml(validatedEmail)}</p>
        <p><strong>Category:</strong> ${escapeHtml(category) || 'N/A'}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subjectText) || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br>') || 'N/A'}</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Support Request Has Been Received</h2>
        <p>Thank you for contacting GOALS360 support. We've received your request and will respond within 24-48 hours.</p>
        <p><strong>Category:</strong> ${escapeHtml(category) || 'N/A'}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subjectText) || 'N/A'}</p>
        <p><strong>Your Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br>') || 'N/A'}</p>
        <p>We'll get back to you soon!</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    } else if (type === 'bug') {
      const title = sanitizeString(data.title, 100);
      const severity = sanitizeString(data.severity, 20);
      const area = sanitizeString(data.area, 50);
      const happened = sanitizeString(data.happened, 2000);
      const expected = sanitizeString(data.expected, 1000);
      const steps = Array.isArray(data.steps) 
        ? data.steps.slice(0, 10).map((s: unknown) => sanitizeString(s, 200))
        : [];
      
      subject = `Bug Report: ${escapeHtml(title) || 'No Title'}`;
      adminHtml = `
        <h2>New Bug Report</h2>
        <p><strong>From:</strong> ${escapeHtml(validatedEmail)}</p>
        <p><strong>Title:</strong> ${escapeHtml(title) || 'N/A'}</p>
        <p><strong>Severity:</strong> ${escapeHtml(severity) || 'N/A'}</p>
        <p><strong>Area:</strong> ${escapeHtml(area) || 'N/A'}</p>
        <p><strong>What happened:</strong></p>
        <p>${escapeHtml(happened).replace(/\n/g, '<br>') || 'N/A'}</p>
        ${expected ? `<p><strong>Expected:</strong></p><p>${escapeHtml(expected).replace(/\n/g, '<br>')}</p>` : ''}
        ${steps.length > 0 ? `
          <p><strong>Steps to reproduce:</strong></p>
          <ol>${steps.map((step: string) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
        ` : ''}
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Bug Report Has Been Received</h2>
        <p>Thank you for reporting this bug. We appreciate your help in improving GOALS360!</p>
        <p><strong>Title:</strong> ${escapeHtml(title) || 'N/A'}</p>
        <p><strong>Severity:</strong> ${escapeHtml(severity) || 'N/A'}</p>
        <p>We'll investigate this issue and get back to you if we need more information.</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    } else if (type === 'feature') {
      const title = sanitizeString(data.title, 100);
      const priority = sanitizeString(data.priority, 20);
      const description = sanitizeString(data.description, 2000);
      const reasonText = sanitizeString(data.reason_text, 1000);
      const reasonTags = Array.isArray(data.reason_tags) 
        ? data.reason_tags.slice(0, 5).map((t: unknown) => sanitizeString(t, 50))
        : [];
      const audienceTags = Array.isArray(data.audience_tags)
        ? data.audience_tags.slice(0, 5).map((t: unknown) => sanitizeString(t, 50))
        : [];
      
      subject = `Feature Request: ${escapeHtml(title) || 'No Title'}`;
      adminHtml = `
        <h2>New Feature Request</h2>
        <p><strong>From:</strong> ${escapeHtml(validatedEmail)}</p>
        <p><strong>Title:</strong> ${escapeHtml(title) || 'N/A'}</p>
        <p><strong>Priority:</strong> ${escapeHtml(priority) || 'N/A'}</p>
        <p><strong>Description:</strong></p>
        <p>${escapeHtml(description).replace(/\n/g, '<br>') || 'N/A'}</p>
        ${reasonText ? `<p><strong>Reason:</strong></p><p>${escapeHtml(reasonText).replace(/\n/g, '<br>')}</p>` : ''}
        ${reasonTags.length > 0 ? `<p><strong>Reason Tags:</strong> ${reasonTags.map((t: string) => escapeHtml(t)).join(', ')}</p>` : ''}
        ${audienceTags.length > 0 ? `<p><strong>Audience:</strong> ${audienceTags.map((t: string) => escapeHtml(t)).join(', ')}</p>` : ''}
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
      userHtml = `
        <h2>Your Feature Request Has Been Received</h2>
        <p>Thank you for your suggestion! We read every feature request and appreciate your input.</p>
        <p><strong>Feature:</strong> ${escapeHtml(title) || 'N/A'}</p>
        <p><strong>Description:</strong></p>
        <p>${escapeHtml(description).replace(/\n/g, '<br>') || 'N/A'}</p>
        <p>We'll review your suggestion and consider it for future updates.</p>
        <p><small>Submitted at: ${new Date().toISOString()}</small></p>
      `;
    }

    const emailData = {
      to_admin: {
        to: ADMIN_EMAIL,
        subject: subject,
        html: adminHtml,
      },
      to_user: {
        to: validatedEmail,
        subject: `GOALS360: ${subject}`,
        html: userHtml,
      },
    };

    console.log('Email prepared for:', validatedEmail, 'Type:', type);

    return new Response(JSON.stringify({ success: true, message: 'Email sent successfully' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in send-support-email:', errorMessage);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'An error occurred processing your request'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
