import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Validate content type
const validateType = (type: unknown): string | null => {
  if (typeof type !== 'string') return null;
  const validTypes = ['recipe', 'tip', 'motivation'];
  return validTypes.includes(type) ? type : null;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authentication to prevent abuse of paid AI quota
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY');
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error('Server configuration error');
    }
    const supabaseAuth = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const type = validateType(body.type);
    
    if (!type) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid content type. Must be: recipe, tip, or motivation' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!apiKey) {
      throw new Error('Server configuration error');
    }

    const currentHour = new Date().getHours();
    let timeContext = "morning";
    if (currentHour >= 12 && currentHour < 17) timeContext = "afternoon";
    else if (currentHour >= 17) timeContext = "evening";

    let prompt = "";
    
    if (type === "recipe") {
      prompt = `Generate a healthy, simple recipe suggestion for ${timeContext}. Return a JSON object with these exact fields:
{
  "title": "Recipe name (max 40 chars)",
  "description": "Brief appetizing description (max 80 chars)",
  "prepTime": "Prep time in minutes (e.g., '15 min')",
  "calories": "Approximate calories (e.g., '320 cal')",
  "ingredients": ["ingredient1", "ingredient2", "ingredient3"] (max 5 ingredients),
  "steps": ["step1", "step2", "step3"] (max 4 simple steps)
}
Only return valid JSON, no markdown or extra text.`;
    } else if (type === "tip") {
      prompt = `Generate a motivational wellness tip for the ${timeContext}. Return a JSON object with these exact fields:
{
  "title": "Short engaging title (max 30 chars)",
  "content": "Practical, actionable wellness tip (max 120 chars)",
  "category": "one of: mindfulness, energy, productivity, nutrition, movement"
}
Only return valid JSON, no markdown or extra text.`;
    } else if (type === "motivation") {
      prompt = `Generate an inspiring motivational quote for personal growth. Return a JSON object:
{
  "quote": "The motivational quote (max 100 chars)",
  "author": "Author name or 'Unknown'"
}
Only return valid JSON, no markdown or extra text.`;
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { 
            role: 'system', 
            content: 'You are a helpful wellness assistant. Always respond with valid JSON only, no markdown formatting.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      console.error('AI Gateway error:', response.status);
      throw new Error('Content generation temporarily unavailable');
    }

    const data = await response.json();
    let content = data.choices[0].message.content;
    
    // Clean up markdown if present
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const parsed = JSON.parse(content);

    return new Response(JSON.stringify({ success: true, data: parsed }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in generate-discover-content:', errorMessage);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'An error occurred generating content'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
