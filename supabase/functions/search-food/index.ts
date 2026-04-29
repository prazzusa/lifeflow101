import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// USDA FoodData Central API - free to use with demo key
const USDA_API_URL = 'https://api.nal.usda.gov/fdc/v1';
const USDA_API_KEY = 'DEMO_KEY'; // Free demo key, works for basic usage
const EDAMAM_APP_ID = Deno.env.get('EDAMAM_APP_ID');
const EDAMAM_APP_KEY = Deno.env.get('EDAMAM_APP_KEY');

interface FoodSearchResult {
  fdcId: number;
  description: string;
  dataType: string;
  brandOwner?: string;
  foodNutrients: Array<{
    nutrientId: number;
    nutrientName: string;
    value: number;
    unitName: string;
  }>;
  servingSize?: number;
  servingSizeUnit?: string;
}

// Input validation
const sanitizeQuery = (query: unknown): string | null => {
  if (typeof query !== 'string') return null;
  // Only allow alphanumeric, spaces, and common food characters
  const sanitized = query
    .replace(/[^a-zA-Z0-9\s\-',]/g, '')
    .trim()
    .slice(0, 100);
  return sanitized.length >= 2 ? sanitized : null;
};

const validatePageSize = (pageSize: unknown): number => {
  if (typeof pageSize !== 'number') return 10;
  return Math.min(Math.max(1, Math.floor(pageSize)), 25);
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authentication to prevent abuse of paid Edamam quota
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ foods: [], error: 'Unauthorized' }),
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
        JSON.stringify({ foods: [], error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const query = sanitizeQuery(body.query);
    const pageSize = validatePageSize(body.pageSize);

    if (!query) {
      return new Response(
        JSON.stringify({ foods: [], error: 'Query must be 2-100 alphanumeric characters' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let foods: any[] = [];

    if (EDAMAM_APP_ID && EDAMAM_APP_KEY) {
      const edamamUrl =
        `https://api.edamam.com/api/food-database/v2/parser?` +
        `ingr=${encodeURIComponent(query)}&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_APP_KEY}`;
      const edamamResponse = await fetch(edamamUrl);

      if (edamamResponse.ok) {
        const edamamData = await edamamResponse.json();
        foods = (edamamData.hints || []).slice(0, pageSize).map((hint: any) => {
          const nutrients = hint.food?.nutrients || {};
          return {
            name: sanitizeOutput(hint.food?.label || "Unknown"),
            emoji: getFoodEmoji(hint.food?.label || ""),
            baseCalories: Math.round(nutrients.ENERC_KCAL || 0),
            baseServing: 100,
            servingUnit: "g",
            macros: {
              protein: Math.round((nutrients.PROCNT || 0) * 10) / 10,
              carbs: Math.round((nutrients.CHOCDF || 0) * 10) / 10,
              fat: Math.round((nutrients.FAT || 0) * 10) / 10,
            },
          };
        });
      }
    }

    if (foods.length === 0) {
      // Search USDA FoodData Central
      const searchUrl = `${USDA_API_URL}/foods/search?api_key=${USDA_API_KEY}&query=${encodeURIComponent(query)}&pageSize=${pageSize}&dataType=Foundation,SR Legacy,Branded`;
      
      const response = await fetch(searchUrl);
      
      if (!response.ok) {
        throw new Error(`Food API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Transform results to our format
      foods = (data.foods || []).map((food: FoodSearchResult) => {
        // Extract key nutrients with precise matching to avoid false positives
        const getNutrient = (names: string[], preferredUnit?: string) => {
          // First try exact-ish match with preferred unit (e.g. KCAL not kJ for energy)
          if (preferredUnit) {
            const exact = food.foodNutrients?.find(n =>
              names.some(name => n.nutrientName?.toLowerCase().includes(name.toLowerCase())) &&
              n.unitName?.toLowerCase() === preferredUnit.toLowerCase()
            );
            if (exact) return exact.value || 0;
          }
          const nutrient = food.foodNutrients?.find(n => 
            names.some(name => n.nutrientName?.toLowerCase().includes(name.toLowerCase()))
          );
          return nutrient?.value || 0;
        };

        // Energy: prefer KCAL unit to avoid grabbing kJ (which is ~4.2x higher)
        const calories = getNutrient(['energy'], 'kcal');
        // Protein: "Protein" is unambiguous
        const protein = getNutrient(['protein']);
        // Carbs: "Carbohydrate, by difference" – unambiguous with 'carbohydrate'
        const carbs = getNutrient(['carbohydrate']);
        // Fat: use 'total lipid' first to avoid matching "Fatty acids, total saturated"
        const fatNutrient = food.foodNutrients?.find(n =>
          n.nutrientName?.toLowerCase().includes('total lipid')
        );
        const fat = fatNutrient?.value || getNutrient(['total fat']);

        // Determine serving unit and base serving based on food type
        const description = (food.description || '').toLowerCase();
        const servingInfo = getSmartServingUnit(description, food.servingSize);
        const { unit: servingUnit, serving: baseServing } = servingInfo;

        // Calculate calories: USDA nutrients are per 100g
        // For piece items, use the gram weight per piece to get accurate calories
        let calorieMultiplier: number;
        if (servingInfo.gramsPerPiece) {
          calorieMultiplier = servingInfo.gramsPerPiece / 100;
        } else if (servingUnit === 'cup') {
          // Approximate: 1 cup ≈ 240ml ≈ varying grams, use apiServingSize or 240
          calorieMultiplier = (food.servingSize || 240) / 100;
        } else {
          calorieMultiplier = baseServing / 100;
        }

        return {
          fdcId: food.fdcId,
          name: sanitizeOutput(food.description || "Unknown"),
          brandOwner: sanitizeOutput(food.brandOwner || ""),
          emoji: getFoodEmoji(food.description || ""),
          baseCalories: Math.round(calories * calorieMultiplier),
          baseServing,
          servingUnit,
          macros: {
            protein: Math.round(protein * calorieMultiplier * 10) / 10,
            carbs: Math.round(carbs * calorieMultiplier * 10) / 10,
            fat: Math.round(fat * calorieMultiplier * 10) / 10,
          },
        };
      });
    }

    return new Response(
      JSON.stringify({ foods, provider: foods.length > 0 && EDAMAM_APP_ID ? "edamam" : "usda" }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Food search error:', error);
    return new Response(
      JSON.stringify({ foods: [], error: 'An error occurred searching for foods' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Determine smart serving unit based on food description
function getSmartServingUnit(description: string, apiServingSize?: number): { unit: 'g' | 'ml' | 'piece' | 'cup' | 'oz'; serving: number; gramsPerPiece?: number } {
  const lower = description.toLowerCase();

  // Drinks / liquids
  if (lower.includes('juice') || lower.includes('milk') || lower.includes('beverage') || lower.includes('drink') ||
      lower.includes('soda') || lower.includes('cola') || lower.includes('coffee') || lower.includes('tea') ||
      lower.includes('smoothie') || lower.includes('shake') || lower.includes('water') || lower.includes('broth') ||
      lower.includes('soup')) {
    return { unit: 'ml', serving: apiServingSize || 250 };
  }

  // Items typically counted as pieces – map to typical gram weight per piece
  const pieceWeights: Record<string, number> = {
    'bread': 30, 'slice': 30, 'egg': 50, 'banana': 120, 'apple': 180,
    'orange': 150, 'cookie': 30, 'biscuit': 25, 'muffin': 115,
    'donut': 60, 'doughnut': 60, 'bagel': 100, 'tortilla': 45,
    'wrap': 60, 'roll': 50, 'croissant': 60, 'waffle': 75,
    'pancake': 75, 'taco': 55, 'burrito': 200, 'sandwich': 150,
    'burger': 200, 'hot dog': 100, 'sausage': 75, 'bar': 40,
    'candy': 15, 'piece': 50, 'wing': 45, 'drumstick': 75,
    'thigh': 115, 'breast': 175, 'fillet': 170, 'steak': 225,
    'chop': 150, 'patty': 115, 'cake': 80, 'pie': 125,
    'brownie': 60, 'cupcake': 65,
  };
  for (const [pattern, grams] of Object.entries(pieceWeights)) {
    if (lower.includes(pattern)) {
      return { unit: 'piece', serving: 1, gramsPerPiece: grams };
    }
  }

  // Cup-based items
  if (lower.includes('cereal') || lower.includes('oat') || lower.includes('granola') ||
      lower.includes('yogurt') || lower.includes('ice cream') || lower.includes('cottage cheese')) {
    return { unit: 'cup', serving: 1 };
  }

  // Default to grams
  return { unit: 'g', serving: apiServingSize || 100 };
}

// Sanitize output to prevent XSS
function sanitizeOutput(str: string): string {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[<>]/g, '')
    .slice(0, 200)
    .trim();
}

function getFoodEmoji(name: string): string {
  if (typeof name !== 'string') return '🍽️';
  const lower = name.toLowerCase();
  
  // Fruits
  if (lower.includes('apple')) return '🍎';
  if (lower.includes('banana')) return '🍌';
  if (lower.includes('orange')) return '🍊';
  if (lower.includes('grape')) return '🍇';
  if (lower.includes('strawberry')) return '🍓';
  if (lower.includes('watermelon')) return '🍉';
  if (lower.includes('lemon')) return '🍋';
  if (lower.includes('peach')) return '🍑';
  if (lower.includes('cherry')) return '🍒';
  if (lower.includes('mango')) return '🥭';
  if (lower.includes('pineapple')) return '🍍';
  if (lower.includes('coconut')) return '🥥';
  if (lower.includes('avocado')) return '🥑';
  
  // Vegetables
  if (lower.includes('carrot')) return '🥕';
  if (lower.includes('broccoli')) return '🥦';
  if (lower.includes('corn')) return '🌽';
  if (lower.includes('potato')) return '🥔';
  if (lower.includes('tomato')) return '🍅';
  if (lower.includes('cucumber')) return '🥒';
  if (lower.includes('salad') || lower.includes('lettuce')) return '🥗';
  if (lower.includes('pepper')) return '🌶️';
  if (lower.includes('onion')) return '🧅';
  if (lower.includes('garlic')) return '🧄';
  
  // Proteins
  if (lower.includes('chicken')) return '🍗';
  if (lower.includes('beef') || lower.includes('steak')) return '🥩';
  if (lower.includes('pork') || lower.includes('bacon')) return '🥓';
  if (lower.includes('fish') || lower.includes('salmon') || lower.includes('tuna')) return '🐟';
  if (lower.includes('shrimp') || lower.includes('prawn')) return '🦐';
  if (lower.includes('egg')) return '🥚';
  if (lower.includes('turkey')) return '🦃';
  
  // Dairy
  if (lower.includes('milk')) return '🥛';
  if (lower.includes('cheese')) return '🧀';
  if (lower.includes('yogurt')) return '🥛';
  if (lower.includes('butter')) return '🧈';
  if (lower.includes('ice cream')) return '🍨';
  
  // Grains & Bread
  if (lower.includes('bread')) return '🍞';
  if (lower.includes('rice')) return '🍚';
  if (lower.includes('pasta') || lower.includes('spaghetti')) return '🍝';
  if (lower.includes('pizza')) return '🍕';
  if (lower.includes('sandwich')) return '🥪';
  if (lower.includes('burger') || lower.includes('hamburger')) return '🍔';
  if (lower.includes('taco')) return '🌮';
  if (lower.includes('burrito')) return '🌯';
  if (lower.includes('cereal') || lower.includes('oat')) return '🥣';
  if (lower.includes('pancake') || lower.includes('waffle')) return '🧇';
  
  // Drinks
  if (lower.includes('coffee')) return '☕';
  if (lower.includes('tea')) return '🍵';
  if (lower.includes('juice')) return '🧃';
  if (lower.includes('smoothie')) return '🥤';
  if (lower.includes('soda') || lower.includes('cola')) return '🥤';
  if (lower.includes('water')) return '💧';
  if (lower.includes('beer')) return '🍺';
  if (lower.includes('wine')) return '🍷';
  
  // Sweets
  if (lower.includes('chocolate')) return '🍫';
  if (lower.includes('cookie')) return '🍪';
  if (lower.includes('cake')) return '🍰';
  if (lower.includes('donut') || lower.includes('doughnut')) return '🍩';
  if (lower.includes('candy')) return '🍬';
  if (lower.includes('honey')) return '🍯';
  
  // Nuts & Snacks
  if (lower.includes('nut') || lower.includes('almond') || lower.includes('peanut')) return '🥜';
  if (lower.includes('popcorn')) return '🍿';
  if (lower.includes('pretzel')) return '🥨';
  if (lower.includes('chip') || lower.includes('crisp')) return '🍟';
  
  // Default
  return '🍽️';
}
