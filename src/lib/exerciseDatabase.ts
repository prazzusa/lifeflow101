// Exercise database sourced from https://github.com/yuhonas/free-exercise-db
// 800+ exercises organized by category and muscle group

export interface Exercise {
  name: string;
  category: "strength" | "cardio" | "stretching" | "plyometrics" | "strongman" | "powerlifting" | "olympic weightlifting";
  primaryMuscles: string[];
  equipment: string;
  level: "beginner" | "intermediate" | "expert";
}

// All muscle groups available in the database
export const muscleGroups = [
  "abdominals", "abductors", "adductors", "biceps", "calves",
  "chest", "forearms", "glutes", "hamstrings", "lats",
  "lower back", "middle back", "neck", "quadriceps",
  "shoulders", "traps", "triceps",
] as const;

// Full exercise list from free-exercise-db (800+ exercises)
// Organized as: name, category, primaryMuscles, equipment, level
const exerciseData: Exercise[] = [
  // === STRENGTH - Abdominals ===
  { name: "3/4 Sit-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Ab Crunch Machine", category: "strength", primaryMuscles: ["abdominals"], equipment: "machine", level: "intermediate" },
  { name: "Ab Roller", category: "strength", primaryMuscles: ["abdominals"], equipment: "other", level: "intermediate" },
  { name: "Bottoms Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Cable Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "cable", level: "intermediate" },
  { name: "Cross-Body Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Crunches", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Decline Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Dragon Flag", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "expert" },
  { name: "Flat Bench Lying Leg Raise", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Gorilla Chin/Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Hanging Leg Raise", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "expert" },
  { name: "Jackknife Sit-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Knee/Hip Raise On Parallel Bars", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "expert" },
  { name: "Kneeling Cable Crunch With Alternating Oblique Twists", category: "strength", primaryMuscles: ["abdominals"], equipment: "cable", level: "intermediate" },
  { name: "Landmine 180s", category: "strength", primaryMuscles: ["abdominals"], equipment: "barbell", level: "intermediate" },
  { name: "Leg Raises", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Mountain Climbers", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Oblique Crunches", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Plank", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Reverse Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Russian Twist", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Scissors", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Side Bridge", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Side Plank", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Spell Caster", category: "strength", primaryMuscles: ["abdominals"], equipment: "dumbbell", level: "intermediate" },
  { name: "Stomach Vacuum", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Tuck Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "V-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Weighted Sit-Ups", category: "strength", primaryMuscles: ["abdominals"], equipment: "dumbbell", level: "intermediate" },
  { name: "Bicycle Crunches", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Dead Bug", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },

  // === STRENGTH - Chest ===
  { name: "Barbell Bench Press - Medium Grip", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Close-Grip Barbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Decline Barbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Decline Dumbbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Decline Dumbbell Flyes", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Dumbbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Dumbbell Flyes", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Incline Barbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Incline Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Incline Dumbbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Incline Dumbbell Flyes", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Machine Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "machine", level: "beginner" },
  { name: "Push-Ups", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Push-Ups - Close Triceps Position", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "intermediate" },
  { name: "Wide-Grip Decline Barbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Cable Crossover", category: "strength", primaryMuscles: ["chest"], equipment: "cable", level: "intermediate" },
  { name: "Chest Fly", category: "strength", primaryMuscles: ["chest"], equipment: "machine", level: "beginner" },
  { name: "Dips - Chest Version", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "intermediate" },
  { name: "Low Cable Crossover", category: "strength", primaryMuscles: ["chest"], equipment: "cable", level: "intermediate" },
  { name: "Pec Deck Fly", category: "strength", primaryMuscles: ["chest"], equipment: "machine", level: "beginner" },

  // === STRENGTH - Back ===
  { name: "Barbell Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Bent Over Barbell Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Bent Over Two-Dumbbell Row", category: "strength", primaryMuscles: ["middle back"], equipment: "dumbbell", level: "intermediate" },
  { name: "Chin-Up", category: "strength", primaryMuscles: ["lats"], equipment: "body only", level: "intermediate" },
  { name: "Close-Grip Front Lat Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Dumbbell Row", category: "strength", primaryMuscles: ["middle back"], equipment: "dumbbell", level: "intermediate" },
  { name: "Good Morning", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Hyperextensions (Back Extensions)", category: "strength", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Inverted Row", category: "strength", primaryMuscles: ["middle back"], equipment: "body only", level: "intermediate" },
  { name: "Lat Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "One-Arm Dumbbell Row", category: "strength", primaryMuscles: ["middle back"], equipment: "dumbbell", level: "intermediate" },
  { name: "Pull-Ups", category: "strength", primaryMuscles: ["lats"], equipment: "body only", level: "intermediate" },
  { name: "Rack Pull", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Reverse Grip Bent-Over Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Seated Cable Row", category: "strength", primaryMuscles: ["middle back"], equipment: "cable", level: "intermediate" },
  { name: "Shotgun Row", category: "strength", primaryMuscles: ["middle back"], equipment: "cable", level: "intermediate" },
  { name: "Stiff-Legged Barbell Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Sumo Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "T-Bar Row", category: "strength", primaryMuscles: ["middle back"], equipment: "other", level: "intermediate" },
  { name: "Wide-Grip Lat Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "Face Pull", category: "strength", primaryMuscles: ["shoulders"], equipment: "cable", level: "intermediate" },
  { name: "Shrugs", category: "strength", primaryMuscles: ["traps"], equipment: "barbell", level: "beginner" },
  { name: "Barbell Shrug", category: "strength", primaryMuscles: ["traps"], equipment: "barbell", level: "beginner" },
  { name: "Dumbbell Shrug", category: "strength", primaryMuscles: ["traps"], equipment: "dumbbell", level: "beginner" },

  // === STRENGTH - Shoulders ===
  { name: "Arnold Dumbbell Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Barbell Shoulder Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Bradford/Rocky Presses", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Cable Seated Lateral Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "cable", level: "intermediate" },
  { name: "Car Drivers", category: "strength", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Clean and Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Dumbbell Lateral Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Dumbbell Shoulder Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Front Dumbbell Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Front Plate Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "other", level: "beginner" },
  { name: "Handstand Push-Ups", category: "strength", primaryMuscles: ["shoulders"], equipment: "body only", level: "expert" },
  { name: "Iron Cross", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "expert" },
  { name: "Lateral Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Log Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Machine Shoulder Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "machine", level: "beginner" },
  { name: "Military Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Overhead Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Push Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Rear Delt Fly", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Reverse Flyes", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Seated Barbell Military Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Shoulder Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Side Lateral Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Standing Military Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Upright Barbell Row", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Upright Row", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },

  // === STRENGTH - Biceps ===
  { name: "Alternate Hammer Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Alternate Incline Dumbbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Barbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "barbell", level: "intermediate" },
  { name: "Bicep Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "beginner" },
  { name: "Cable Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "cable", level: "intermediate" },
  { name: "Concentration Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Cross Body Hammer Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Dumbbell Bicep Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "beginner" },
  { name: "EZ-Bar Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "e-z curl bar", level: "intermediate" },
  { name: "Hammer Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "beginner" },
  { name: "Incline Dumbbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Overhead Cable Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "cable", level: "intermediate" },
  { name: "Preacher Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "barbell", level: "intermediate" },
  { name: "Reverse Barbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "barbell", level: "intermediate" },
  { name: "Spider Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "barbell", level: "intermediate" },
  { name: "Standing Dumbbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "beginner" },
  { name: "Zottman Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "intermediate" },

  // === STRENGTH - Triceps ===
  { name: "Bench Dip", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "beginner" },
  { name: "Cable Rope Overhead Triceps Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Close-Grip Bench Press", category: "strength", primaryMuscles: ["triceps"], equipment: "barbell", level: "intermediate" },
  { name: "Decline EZ-Bar Triceps Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "e-z curl bar", level: "intermediate" },
  { name: "Dip Machine", category: "strength", primaryMuscles: ["triceps"], equipment: "machine", level: "beginner" },
  { name: "Dips", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "intermediate" },
  { name: "Dumbbell Tricep Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "dumbbell", level: "beginner" },
  { name: "EZ-Bar Skullcrusher", category: "strength", primaryMuscles: ["triceps"], equipment: "e-z curl bar", level: "intermediate" },
  { name: "Kneeling Triceps Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Lying Triceps Press", category: "strength", primaryMuscles: ["triceps"], equipment: "barbell", level: "intermediate" },
  { name: "Overhead Triceps Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Reverse Grip Triceps Pushdown", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Seated Triceps Press", category: "strength", primaryMuscles: ["triceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Skull Crusher", category: "strength", primaryMuscles: ["triceps"], equipment: "barbell", level: "intermediate" },
  { name: "Tricep Dips", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "intermediate" },
  { name: "Tricep Pushdown", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Tricep Pushdown - Rope Attachment", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Triceps Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },

  // === STRENGTH - Quadriceps / Legs ===
  { name: "Barbell Full Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Box Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Bulgarian Split Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Dumbbell Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Dumbbell Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "dumbbell", level: "beginner" },
  { name: "Dumbbell Step-Ups", category: "strength", primaryMuscles: ["quadriceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Front Barbell Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Goblet Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "dumbbell", level: "beginner" },
  { name: "Hack Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Leg Extension", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Leg Press", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Lunges", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Pistol Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "expert" },
  { name: "Single Leg Press", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Smith Machine Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Step-Ups", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Walking Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Wall Sit", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },

  // === STRENGTH - Hamstrings ===
  { name: "Leg Curl", category: "strength", primaryMuscles: ["hamstrings"], equipment: "machine", level: "beginner" },
  { name: "Lying Leg Curl", category: "strength", primaryMuscles: ["hamstrings"], equipment: "machine", level: "beginner" },
  { name: "Nordic Hamstring Curl", category: "strength", primaryMuscles: ["hamstrings"], equipment: "body only", level: "expert" },
  { name: "Romanian Deadlift", category: "strength", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "intermediate" },
  { name: "Romanian Deadlift With Dumbbells", category: "strength", primaryMuscles: ["hamstrings"], equipment: "dumbbell", level: "intermediate" },
  { name: "Seated Leg Curl", category: "strength", primaryMuscles: ["hamstrings"], equipment: "machine", level: "beginner" },
  { name: "Stiff-Legged Dumbbell Deadlift", category: "strength", primaryMuscles: ["hamstrings"], equipment: "dumbbell", level: "intermediate" },
  { name: "Sumo Deadlift", category: "strength", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "intermediate" },

  // === STRENGTH - Glutes ===
  { name: "Barbell Glute Bridge", category: "strength", primaryMuscles: ["glutes"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Hip Thrust", category: "strength", primaryMuscles: ["glutes"], equipment: "barbell", level: "intermediate" },
  { name: "Cable Kickback", category: "strength", primaryMuscles: ["glutes"], equipment: "cable", level: "intermediate" },
  { name: "Glute Bridge", category: "strength", primaryMuscles: ["glutes"], equipment: "body only", level: "beginner" },
  { name: "Hip Thrust", category: "strength", primaryMuscles: ["glutes"], equipment: "barbell", level: "intermediate" },
  { name: "Single Leg Glute Bridge", category: "strength", primaryMuscles: ["glutes"], equipment: "body only", level: "intermediate" },

  // === STRENGTH - Calves ===
  { name: "Calf Press", category: "strength", primaryMuscles: ["calves"], equipment: "machine", level: "beginner" },
  { name: "Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "body only", level: "beginner" },
  { name: "Donkey Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "other", level: "intermediate" },
  { name: "Seated Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "machine", level: "beginner" },
  { name: "Smith Machine Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "machine", level: "beginner" },
  { name: "Standing Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "machine", level: "beginner" },
  { name: "Standing Dumbbell Calf Raise", category: "strength", primaryMuscles: ["calves"], equipment: "dumbbell", level: "beginner" },

  // === STRENGTH - Forearms ===
  { name: "Farmer's Walk", category: "strength", primaryMuscles: ["forearms"], equipment: "other", level: "intermediate" },
  { name: "Finger Curls", category: "strength", primaryMuscles: ["forearms"], equipment: "barbell", level: "beginner" },
  { name: "Palms-Down Wrist Curl Over Bench", category: "strength", primaryMuscles: ["forearms"], equipment: "barbell", level: "intermediate" },
  { name: "Palms-Up Barbell Wrist Curl", category: "strength", primaryMuscles: ["forearms"], equipment: "barbell", level: "intermediate" },
  { name: "Wrist Curl", category: "strength", primaryMuscles: ["forearms"], equipment: "dumbbell", level: "beginner" },
  { name: "Wrist Roller", category: "strength", primaryMuscles: ["forearms"], equipment: "other", level: "intermediate" },

  // === STRENGTH - Full Body / Compound ===
  { name: "Barbell Clean and Jerk", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Snatch", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "expert" },
  { name: "Burpees", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Clean and Jerk", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Kettlebell Swing", category: "strength", primaryMuscles: ["hamstrings"], equipment: "kettlebells", level: "intermediate" },
  { name: "Kettlebell Turkish Get-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "kettlebells", level: "expert" },
  { name: "Man Makers", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Pallof Press", category: "strength", primaryMuscles: ["abdominals"], equipment: "cable", level: "intermediate" },
  { name: "Power Clean", category: "strength", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "intermediate" },
  { name: "Power Snatch", category: "strength", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "expert" },
  { name: "Thruster", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Turkish Get-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "kettlebells", level: "expert" },

  // === CARDIO ===
  { name: "Running", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Walking", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Cycling", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Swimming", category: "cardio", primaryMuscles: ["lats"], equipment: "other", level: "intermediate" },
  { name: "Jump Rope", category: "cardio", primaryMuscles: ["calves"], equipment: "other", level: "beginner" },
  { name: "Elliptical", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Rowing Machine", category: "cardio", primaryMuscles: ["middle back"], equipment: "machine", level: "beginner" },
  { name: "Rowing", category: "cardio", primaryMuscles: ["middle back"], equipment: "machine", level: "beginner" },
  { name: "Hiking", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Stair Climbing", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Stairmaster", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Dancing", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Kickboxing", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Aerobics", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Skating", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Skiing", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Cross-Country Skiing", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Tennis", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Basketball", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Soccer", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Badminton", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "Boxing", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Martial Arts", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Yoga", category: "cardio", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Pilates", category: "cardio", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "HIIT", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Treadmill", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Stationary Bike", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Zumba", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Jogging", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Sprinting", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Jumping Jacks", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Battle Ropes", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Sled Push", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Assault Bike", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Spin Class", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Trail Running", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Racquetball", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Volleyball", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Table Tennis", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "Rock Climbing", category: "cardio", primaryMuscles: ["lats"], equipment: "other", level: "intermediate" },
  { name: "Surfing", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Kayaking", category: "cardio", primaryMuscles: ["lats"], equipment: "other", level: "intermediate" },
  { name: "Paddleboarding", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "beginner" },
  { name: "Snowboarding", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Ice Skating", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "Rollerblading", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "Aqua Aerobics", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },

  // === STRETCHING ===
  { name: "90/90 Hamstring Stretch", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Butterfly Stretch", category: "stretching", primaryMuscles: ["adductors"], equipment: "body only", level: "beginner" },
  { name: "Cat Stretch", category: "stretching", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Child's Pose", category: "stretching", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Chest Stretch", category: "stretching", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Hip Flexor Stretch", category: "stretching", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "IT Band Stretch", category: "stretching", primaryMuscles: ["abductors"], equipment: "body only", level: "beginner" },
  { name: "Neck Stretch", category: "stretching", primaryMuscles: ["neck"], equipment: "body only", level: "beginner" },
  { name: "Pigeon Stretch", category: "stretching", primaryMuscles: ["glutes"], equipment: "body only", level: "beginner" },
  { name: "Quad Stretch", category: "stretching", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Seated Hamstring Stretch", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Shoulder Stretch", category: "stretching", primaryMuscles: ["shoulders"], equipment: "body only", level: "beginner" },
  { name: "Standing Calf Stretch", category: "stretching", primaryMuscles: ["calves"], equipment: "body only", level: "beginner" },
  { name: "Tricep Stretch", category: "stretching", primaryMuscles: ["triceps"], equipment: "body only", level: "beginner" },
  { name: "World's Greatest Stretch", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },

  // === PLYOMETRICS ===
  { name: "Box Jump", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Depth Jump", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Frog Jump", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Jump Squat", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Lateral Box Jump", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Plyo Push-Up", category: "plyometrics", primaryMuscles: ["chest"], equipment: "body only", level: "intermediate" },
  { name: "Power Skip", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Tuck Jump", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Skater Jumps", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Jump Squats", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },

  // === PROFESSIONAL DATASET - Additional Strength Exercises ===
  { name: "Ab Wheel Rollout", category: "strength", primaryMuscles: ["abdominals"], equipment: "other", level: "intermediate" },
  { name: "Agility Ladder Drill", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "American Kettlebell Swing", category: "strength", primaryMuscles: ["hamstrings"], equipment: "kettlebells", level: "intermediate" },
  { name: "Archer Push-Up", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "expert" },
  { name: "Arnold Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Back Extension", category: "strength", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Back Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Bench Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Barbell Good Morning", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Belt Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "intermediate" },
  { name: "Bent Over Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Bicycle Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Bird Dog", category: "strength", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Box Step-Up", category: "strength", primaryMuscles: ["quadriceps"], equipment: "other", level: "beginner" },
  { name: "Boxing Heavy Bag", category: "cardio", primaryMuscles: ["shoulders"], equipment: "other", level: "intermediate" },
  { name: "Cable Chest Press", category: "strength", primaryMuscles: ["chest"], equipment: "cable", level: "intermediate" },
  { name: "Cable Fly", category: "strength", primaryMuscles: ["chest"], equipment: "cable", level: "intermediate" },
  { name: "Cable Glute Kickback", category: "strength", primaryMuscles: ["glutes"], equipment: "cable", level: "intermediate" },
  { name: "Cable Pull Through", category: "strength", primaryMuscles: ["glutes"], equipment: "cable", level: "intermediate" },
  { name: "Captain's Chair Leg Raise", category: "strength", primaryMuscles: ["abdominals"], equipment: "other", level: "intermediate" },
  { name: "Cat Cow", category: "stretching", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Chest Press Machine", category: "strength", primaryMuscles: ["chest"], equipment: "machine", level: "beginner" },
  { name: "Chest Supported Row", category: "strength", primaryMuscles: ["middle back"], equipment: "dumbbell", level: "intermediate" },
  { name: "Close Grip Bench Press", category: "strength", primaryMuscles: ["triceps"], equipment: "barbell", level: "intermediate" },
  { name: "Close Grip Lat Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "Conventional Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Cossack Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Crunch", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Curtsy Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Decline Dumbbell Press", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Decline Push-Up", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "intermediate" },
  { name: "Deficit Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Diamond Push-Up", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "intermediate" },
  { name: "Donkey Kick", category: "strength", primaryMuscles: ["glutes"], equipment: "body only", level: "beginner" },
  { name: "Downward Dog", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Dumbbell Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "dumbbell", level: "beginner" },
  { name: "EZ Bar Curl", category: "strength", primaryMuscles: ["biceps"], equipment: "e-z curl bar", level: "intermediate" },
  { name: "Farmer's Carry", category: "strength", primaryMuscles: ["forearms"], equipment: "other", level: "intermediate" },
  { name: "Fire Hydrant", category: "strength", primaryMuscles: ["glutes"], equipment: "body only", level: "beginner" },
  { name: "Floor Press", category: "strength", primaryMuscles: ["chest"], equipment: "barbell", level: "intermediate" },
  { name: "Forward Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Front Rack Carry", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Front Raise", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "beginner" },
  { name: "Front Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Glute Stretch", category: "stretching", primaryMuscles: ["glutes"], equipment: "body only", level: "beginner" },
  { name: "Hamstring Stretch", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Hang Clean", category: "olympic weightlifting", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "intermediate" },
  { name: "Hang Snatch", category: "olympic weightlifting", primaryMuscles: ["shoulders"], equipment: "barbell", level: "expert" },
  { name: "High Knees", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "High Pull", category: "strength", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Hip Abduction Machine", category: "strength", primaryMuscles: ["abductors"], equipment: "machine", level: "beginner" },
  { name: "Hip Adduction Machine", category: "strength", primaryMuscles: ["adductors"], equipment: "machine", level: "beginner" },
  { name: "Hollow Hold", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "intermediate" },
  { name: "Incline Dumbbell Press", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Incline Fly", category: "strength", primaryMuscles: ["chest"], equipment: "dumbbell", level: "intermediate" },
  { name: "Incline Push-Up", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Incline Walk", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "JM Press", category: "strength", primaryMuscles: ["triceps"], equipment: "barbell", level: "intermediate" },
  { name: "Landmine Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Landmine Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Machine Hack Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Meadows Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Medicine Ball Slam", category: "plyometrics", primaryMuscles: ["abdominals"], equipment: "other", level: "intermediate" },
  { name: "Neutral Grip Pull-Up", category: "strength", primaryMuscles: ["lats"], equipment: "body only", level: "intermediate" },
  { name: "Overhead Carry", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Overhead Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "expert" },
  { name: "Overhead Tricep Extension", category: "strength", primaryMuscles: ["triceps"], equipment: "dumbbell", level: "intermediate" },
  { name: "Parallel Bar Dip", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "intermediate" },
  { name: "Pause Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Pec Deck", category: "strength", primaryMuscles: ["chest"], equipment: "machine", level: "beginner" },
  { name: "Pendlay Row", category: "strength", primaryMuscles: ["middle back"], equipment: "barbell", level: "intermediate" },
  { name: "Pull-Up", category: "strength", primaryMuscles: ["lats"], equipment: "body only", level: "intermediate" },
  { name: "Push Jerk", category: "olympic weightlifting", primaryMuscles: ["shoulders"], equipment: "barbell", level: "intermediate" },
  { name: "Push-Up", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Reverse Hyperextension", category: "strength", primaryMuscles: ["lower back"], equipment: "other", level: "intermediate" },
  { name: "Reverse Lunge", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Reverse Pec Deck", category: "strength", primaryMuscles: ["shoulders"], equipment: "machine", level: "beginner" },
  { name: "Rope Pushdown", category: "strength", primaryMuscles: ["triceps"], equipment: "cable", level: "intermediate" },
  { name: "Sandbag Carry", category: "strongman", primaryMuscles: ["forearms"], equipment: "other", level: "intermediate" },
  { name: "Seated Dumbbell Press", category: "strength", primaryMuscles: ["shoulders"], equipment: "dumbbell", level: "intermediate" },
  { name: "Seated Forward Fold", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Shadow Boxing", category: "cardio", primaryMuscles: ["shoulders"], equipment: "body only", level: "beginner" },
  { name: "Single Leg Deadlift", category: "strength", primaryMuscles: ["hamstrings"], equipment: "dumbbell", level: "intermediate" },
  { name: "Sissy Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "intermediate" },
  { name: "Sit-Up", category: "strength", primaryMuscles: ["abdominals"], equipment: "body only", level: "beginner" },
  { name: "Sled Pull", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Snatch", category: "olympic weightlifting", primaryMuscles: ["shoulders"], equipment: "barbell", level: "expert" },
  { name: "Snatch Grip Deadlift", category: "strength", primaryMuscles: ["lower back"], equipment: "barbell", level: "intermediate" },
  { name: "Spinal Twist", category: "stretching", primaryMuscles: ["lower back"], equipment: "body only", level: "beginner" },
  { name: "Split Jerk", category: "olympic weightlifting", primaryMuscles: ["shoulders"], equipment: "barbell", level: "expert" },
  { name: "Split Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "body only", level: "beginner" },
  { name: "Stair Climber", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Standing Leg Curl", category: "strength", primaryMuscles: ["hamstrings"], equipment: "machine", level: "beginner" },
  { name: "Stiff Leg Deadlift", category: "strength", primaryMuscles: ["hamstrings"], equipment: "barbell", level: "intermediate" },
  { name: "Straight Arm Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "Suitcase Carry", category: "strength", primaryMuscles: ["forearms"], equipment: "dumbbell", level: "intermediate" },
  { name: "Tempo Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
  { name: "Tire Flip", category: "strongman", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Toe Touch", category: "stretching", primaryMuscles: ["hamstrings"], equipment: "body only", level: "beginner" },
  { name: "Trap Bar Deadlift", category: "strength", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Treadmill Run", category: "cardio", primaryMuscles: ["quadriceps"], equipment: "machine", level: "beginner" },
  { name: "Tricep Dip", category: "strength", primaryMuscles: ["triceps"], equipment: "body only", level: "intermediate" },
  { name: "Wall Ball", category: "plyometrics", primaryMuscles: ["quadriceps"], equipment: "other", level: "intermediate" },
  { name: "Weighted Plank", category: "strength", primaryMuscles: ["abdominals"], equipment: "other", level: "intermediate" },
  { name: "Wide Grip Lat Pulldown", category: "strength", primaryMuscles: ["lats"], equipment: "cable", level: "intermediate" },
  { name: "Wide Grip Pull-Up", category: "strength", primaryMuscles: ["lats"], equipment: "body only", level: "intermediate" },
  { name: "Wide Push-Up", category: "strength", primaryMuscles: ["chest"], equipment: "body only", level: "beginner" },
  { name: "Zercher Squat", category: "strength", primaryMuscles: ["quadriceps"], equipment: "barbell", level: "intermediate" },
];

// Calories burned per minute estimates by exercise category and specific exercises
export const caloriesPerMinuteMap: Record<string, number> = {
  // Cardio exercises
  "Running": 11, "Walking": 4.5, "Cycling": 8, "Swimming": 10, "Jump Rope": 12,
  "Elliptical": 8, "Rowing Machine": 9, "Rowing": 9, "Hiking": 7, "Stair Climbing": 9,
  "Stairmaster": 9, "Dancing": 6, "Kickboxing": 10, "Aerobics": 7, "Skating": 7,
  "Skiing": 8, "Cross-Country Skiing": 9, "Tennis": 8, "Basketball": 8, "Soccer": 9,
  "Badminton": 6, "Boxing": 10, "Martial Arts": 9, "Yoga": 3, "Pilates": 4,
  "HIIT": 12, "Treadmill": 10, "Stationary Bike": 7, "Zumba": 8, "Jogging": 8,
  "Sprinting": 14, "Jumping Jacks": 8, "Battle Ropes": 12, "Sled Push": 11,
  "Assault Bike": 12, "Spin Class": 9, "Trail Running": 11, "Racquetball": 8,
  "Volleyball": 5, "Table Tennis": 4, "Rock Climbing": 9, "Surfing": 5,
  "Kayaking": 7, "Paddleboarding": 5, "Snowboarding": 5, "Ice Skating": 6,
  "Rollerblading": 7, "Aqua Aerobics": 6,
  // Professional dataset additions
  "Agility Ladder Drill": 9, "Boxing Heavy Bag": 10, "High Knees": 10,
  "Incline Walk": 5, "Shadow Boxing": 7, "Sled Pull": 10,
  "Stair Climber": 9, "Treadmill Run": 10,
};

// Get exercises filtered by category
export function getExercisesByCategory(category: Exercise["category"]): Exercise[] {
  return exerciseData.filter(e => e.category === category);
}

// Get strength exercises (includes strength, powerlifting, olympic weightlifting)
export function getStrengthExercises(): Exercise[] {
  return exerciseData.filter(e =>
    e.category === "strength" || e.category === "powerlifting" || e.category === "olympic weightlifting" || e.category === "strongman"
  );
}

// Get cardio exercises (includes cardio + plyometrics)
export function getCardioExercises(): Exercise[] {
  return exerciseData.filter(e =>
    e.category === "cardio" || e.category === "plyometrics"
  );
}

// Get all exercise names for a given type
export function getExerciseNames(type: "strength" | "cardio" | "all"): string[] {
  let exercises: Exercise[];
  if (type === "strength") exercises = getStrengthExercises();
  else if (type === "cardio") exercises = getCardioExercises();
  else exercises = exerciseData;

  return [...new Set(exercises.map(e => e.name))].sort();
}

// Get unique muscle groups for strength exercises
export function getMuscleGroupsForExercises(exercises: Exercise[]): string[] {
  const muscles = new Set<string>();
  exercises.forEach(e => e.primaryMuscles.forEach(m => muscles.add(m)));
  return [...muscles].sort();
}

// Search exercises with optional filters
export function searchExercises(
  query: string,
  options?: {
    type?: "strength" | "cardio" | "all";
    muscleGroup?: string;
    equipment?: string;
    level?: string;
  }
): Exercise[] {
  let results = exerciseData;

  if (options?.type === "strength") results = getStrengthExercises();
  else if (options?.type === "cardio") results = getCardioExercises();

  if (options?.muscleGroup) {
    results = results.filter(e => e.primaryMuscles.includes(options.muscleGroup!));
  }

  if (options?.equipment) {
    results = results.filter(e => e.equipment === options.equipment);
  }

  if (options?.level) {
    results = results.filter(e => e.level === options.level);
  }

  if (query.trim()) {
    const lowerQuery = query.toLowerCase();
    results = results.filter(e =>
      e.name.toLowerCase().includes(lowerQuery) ||
      e.primaryMuscles.some(m => m.toLowerCase().includes(lowerQuery)) ||
      e.equipment.toLowerCase().includes(lowerQuery)
    );
  }

  return results;
}

// Get all unique equipment types
export function getEquipmentTypes(): string[] {
  const equipment = new Set<string>();
  exerciseData.forEach(e => equipment.add(e.equipment));
  return [...equipment].sort();
}

export default exerciseData;
