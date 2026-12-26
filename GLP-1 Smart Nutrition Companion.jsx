import React, { useState, useEffect, useMemo } from 'react';
import {
  Home, Calculator, Beef, Calendar, Search, Droplets, TrendingUp,
  BookOpen, ShoppingCart, CheckCircle2, Heart, User, Menu, X,
  Plus, Trash2, Edit3, RefreshCw, Printer, Download, ChevronRight,
  ChevronLeft, Award, ShieldCheck, AlertCircle, Sparkles, Utensils,
  Clock, Flame, Check, LogOut, Filter, Star, Info, FileText, Activity
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, onSnapshot
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// 1. SAFE FIREBASE INITIALIZATION (Follows strict rules & supports preview)
// ---------------------------------------------------------------------------
let firebaseApp = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'glp1-success-blueprint';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  console.warn('Firebase initialization skipped (running in preview mode):', err);
}

// ---------------------------------------------------------------------------
// 2. DATA LIBRARIES: 36+ US GROCERY FOODS & 30 ORIGINAL RECIPES
// ---------------------------------------------------------------------------
const FOOD_DATABASE = [
  { id: 'f1', name: 'Greek Yogurt (Plain, Nonfat)', serving: '1 cup (227g)', cal: 130, p: 23, c: 9, f: 0, cat: 'Dairy' },
  { id: 'f2', name: 'Rotisserie Chicken Breast (Skinless)', serving: '3 oz (85g)', cal: 140, p: 26, c: 0, f: 3, cat: 'Protein' },
  { id: 'f3', name: 'Large Whole Eggs', serving: '2 eggs', cal: 140, p: 12, c: 1, f: 10, cat: 'Protein' },
  { id: 'f4', name: 'Liquid Egg Whites', serving: '1 cup (240g)', cal: 125, p: 26, c: 2, f: 0, cat: 'Protein' },
  { id: 'f5', name: 'Cottage Cheese (2% Low Fat)', serving: '1 cup (226g)', cal: 180, p: 24, c: 10, f: 5, cat: 'Dairy' },
  { id: 'f6', name: 'Fairlife Nutrition Plan Shake', serving: '1 bottle (11.5 oz)', cal: 150, p: 30, c: 4, f: 2.5, cat: 'Shakes' },
  { id: 'f7', name: 'Atlantic Salmon Fillet (Cooked)', serving: '4 oz (113g)', cal: 233, p: 25, c: 0, f: 14, cat: 'Protein' },
  { id: 'f8', name: 'Extra-Firm Tofu', serving: '4 oz (113g)', cal: 95, p: 10, c: 2, f: 5, cat: 'Vegetarian' },
  { id: 'f9', name: 'Shelled Edamame (Cooked)', serving: '1 cup (155g)', cal: 188, p: 18, c: 14, f: 8, cat: 'Vegetarian' },
  { id: 'f10', name: 'Deli Turkey Breast (Oven Roasted)', serving: '4 oz (113g)', cal: 120, p: 24, c: 2, f: 1.5, cat: 'Protein' },
  { id: 'f11', name: 'Cooked Lentils', serving: '1 cup (198g)', cal: 230, p: 18, c: 40, f: 1, cat: 'Vegetarian' },
  { id: 'f12', name: 'Canned Chunk Light Tuna (in water)', serving: '1 can (5 oz)', cal: 120, p: 27, c: 0, f: 1, cat: 'Protein' },
  { id: 'f13', name: 'Whey Protein Isolate Powder', serving: '1 scoop (30g)', cal: 110, p: 25, c: 2, f: 0.5, cat: 'Shakes' },
  { id: 'f14', name: 'Plant-Based Protein Powder', serving: '1 scoop (32g)', cal: 130, p: 22, c: 5, f: 2.5, cat: 'Shakes' },
  { id: 'f15', name: 'Lean Ground Turkey (93/7 Cooked)', serving: '4 oz (113g)', cal: 170, p: 22, c: 0, f: 9, cat: 'Protein' },
  { id: 'f16', name: 'Shrimp (Cooked)', serving: '4 oz (113g)', cal: 112, p: 24, c: 0, f: 1, cat: 'Protein' },
  { id: 'f17', name: 'Black Beans (Cooked)', serving: '1 cup (172g)', cal: 227, p: 15, c: 41, f: 1, cat: 'Pantry' },
  { id: 'f18', name: 'String Cheese (Part-Skim Mozzarella)', serving: '1 stick (28g)', cal: 80, p: 7, c: 1, f: 6, cat: 'Dairy' },
  { id: 'f19', name: 'Beef Jerky (Original)', serving: '1 oz (28g)', cal: 80, p: 10, c: 5, f: 1, cat: 'Snacks' },
  { id: 'f20', name: 'Avocado (Fresh)', serving: '1/2 medium (75g)', cal: 120, p: 1.5, c: 6, f: 11, cat: 'Produce' },
  { id: 'f21', name: 'Blueberries (Fresh)', serving: '1 cup (148g)', cal: 84, p: 1, c: 21, f: 0.5, cat: 'Produce' },
  { id: 'f22', name: 'Raspberries (Fresh)', serving: '1 cup (123g)', cal: 64, p: 1.5, c: 15, f: 0.8, cat: 'Produce' },
  { id: 'f23', name: 'Rolled Oats (Dry)', serving: '1/2 cup (40g)', cal: 150, p: 5, c: 27, f: 3, cat: 'Pantry' },
  { id: 'f24', name: 'Cooked Quinoa', serving: '1 cup (185g)', cal: 222, p: 8, c: 39, f: 3.5, cat: 'Pantry' },
  { id: 'f25', name: 'Baby Spinach (Raw)', serving: '2 cups (60g)', cal: 14, p: 2, c: 2, f: 0, cat: 'Produce' },
  { id: 'f26', name: 'Broccoli Florets (Steamed)', serving: '1 cup (156g)', cal: 55, p: 4, c: 11, f: 0.6, cat: 'Produce' },
  { id: 'f27', name: 'Chia Seeds', serving: '2 tbsp (28g)', cal: 138, p: 5, c: 12, f: 9, cat: 'Pantry' },
  { id: 'f28', name: 'Almond Butter', serving: '1 tbsp (16g)', cal: 98, p: 3.4, c: 3, f: 9, cat: 'Pantry' },
  { id: 'f29', name: 'Peanut Butter (Natural)', serving: '1 tbsp (16g)', cal: 95, p: 4, c: 3, f: 8, cat: 'Pantry' },
  { id: 'f30', name: 'Apple (Medium)', serving: '1 apple (182g)', cal: 95, p: 0.5, c: 25, f: 0.3, cat: 'Produce' },
  { id: 'f31', name: 'Banana (Medium)', serving: '1 banana (118g)', cal: 105, p: 1.3, c: 27, f: 0.4, cat: 'Produce' },
  { id: 'f32', name: 'Sweet Potato (Baked)', serving: '1 medium (130g)', cal: 112, p: 2, c: 26, f: 0.1, cat: 'Produce' },
  { id: 'f33', name: 'Hummus', serving: '2 tbsp (30g)', cal: 50, p: 2, c: 4, f: 3, cat: 'Snacks' },
  { id: 'f34', name: 'Almonds (Raw)', serving: '1 oz (23 nuts)', cal: 164, p: 6, c: 6, f: 14, cat: 'Snacks' },
  { id: 'f35', name: 'Bone Broth (Chicken)', serving: '1 cup (240ml)', cal: 45, p: 10, c: 0, f: 0, cat: 'Protein' },
  { id: 'f36', name: 'Ezekiel Sprouted Grain Bread', serving: '1 slice', cal: 80, p: 4, c: 15, f: 0.5, cat: 'Pantry' },
];

const RECIPES = [
  // High-Protein Breakfast
  { id: 'r1', title: 'Berry Protein Greek Yogurt Bowl', cat: 'High-Protein Breakfast', slot: 'Breakfast', tags: ['Vegetarian', 'Quick'], time: '5 min', servings: 1, cal: 310, p: 29, c: 32, f: 7, img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80', ingredients: ['1 cup plain nonfat Greek yogurt', '1/2 cup mixed berries', '1 tbsp chia seeds', '1 tbsp chopped almonds', 'Drizzle of honey'], steps: ['Scoop Greek yogurt into a chilled bowl.', 'Top evenly with fresh berries, chia seeds, and almonds.', 'Finish with a light drizzle of honey if desired.'] },
  { id: 'r2', title: 'Spinach & Feta Egg White Scramble', cat: 'High-Protein Breakfast', slot: 'Breakfast', tags: ['Vegetarian', 'Quick'], time: '10 min', servings: 1, cal: 245, p: 28, c: 6, f: 12, img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80', ingredients: ['3/4 cup liquid egg whites', '1 whole egg', '1 cup baby spinach', '2 tbsp crumbled feta', '1 tsp olive oil'], steps: ['Heat olive oil in a nonstick skillet over medium heat.', 'Wilt spinach for 1 minute, then pour in eggs and whites.', 'Gently scramble until set and top with feta cheese.'] },
  { id: 'r3', title: 'Cottage Cheese Berry Toast', cat: 'High-Protein Breakfast', slot: 'Breakfast', tags: ['Vegetarian', 'Budget-Friendly'], time: '5 min', servings: 1, cal: 270, p: 20, c: 28, f: 8, img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80', ingredients: ['2 slices sprouted grain bread', '1/2 cup 2% cottage cheese', '1/3 cup sliced strawberries', 'Dash of cinnamon'], steps: ['Toast the bread until golden.', 'Spread cottage cheese generously over each slice.', 'Top with sliced strawberries and a sprinkle of cinnamon.'] },
  { id: 'r4', title: 'Savory Turkey & Avocado Egg Muffins', cat: 'High-Protein Breakfast', slot: 'Breakfast', tags: ['Dairy-Free', 'Meal Prep'], time: '25 min', servings: 2, cal: 290, p: 27, c: 7, f: 17, img: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=600&q=80', ingredients: ['4 large eggs', '4 oz diced lean turkey', '1/4 cup diced bell pepper', '1/2 avocado sliced on side'], steps: ['Preheat oven to 375°F and grease muffin tin.', 'Divide turkey and peppers into cups, pour whisked eggs over top.', 'Bake 18 minutes and serve with sliced avocado.'] },
  { id: 'r5', title: 'High-Protein Overnight Oats', cat: 'High-Protein Breakfast', slot: 'Breakfast', tags: ['Vegetarian', 'Budget-Friendly'], time: '5 min', servings: 1, cal: 340, p: 26, c: 38, f: 9, img: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=600&q=80', ingredients: ['1/2 cup rolled oats', '1/2 cup unsweetened almond milk', '1/2 scoop vanilla protein powder', '1/2 cup Greek yogurt', '1 tbsp chia seeds'], steps: ['Combine all ingredients in a jar and stir well.', 'Refrigerate overnight (at least 4 hours).', 'Top with berries before serving.'] },

  // Easy Lunches
  { id: 'r6', title: 'Lemon Herb Chicken Quinoa Bowl', cat: 'Easy Lunches', slot: 'Lunch', tags: ['Dairy-Free', 'High-Protein'], time: '15 min', servings: 1, cal: 390, p: 36, c: 34, f: 12, img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', ingredients: ['4 oz rotisserie chicken breast', '1/2 cup cooked quinoa', '1 cup mixed greens', '1/2 cup cucumber diced', '1 tbsp lemon vinaigrette'], steps: ['Layer greens and warm quinoa in a bowl.', 'Top with sliced chicken and crisp cucumber.', 'Drizzle with lemon vinaigrette and cracked pepper.'] },
  { id: 'r7', title: 'Mediterranean Tuna Salad Wrap', cat: 'Easy Lunches', slot: 'Lunch', tags: ['Dairy-Free', 'Quick'], time: '10 min', servings: 1, cal: 330, p: 31, c: 24, f: 12, img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80', ingredients: ['1 can chunk light tuna in water', '1 tbsp olive oil mayo', '1/4 cup diced cucumber & tomato', '1 high-fiber tortilla', '1 cup baby spinach'], steps: ['Drain tuna and mix with mayo, lemon juice, and veggies.', 'Lay spinach on the tortilla and spoon tuna down the center.', 'Roll tightly and slice in half.'] },
  { id: 'r8', title: 'Turkey & Hummus Power Box', cat: 'Easy Lunches', slot: 'Lunch', tags: ['Dairy-Free', 'Quick'], time: '5 min', servings: 1, cal: 310, p: 28, c: 22, f: 11, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', ingredients: ['4 oz oven-roasted turkey breast', '3 tbsp hummus', '1 cup carrot & celery sticks', '1 hard-boiled egg', 'Handful of cherry tomatoes'], steps: ['Roll turkey breast slices for easy eating.', 'Arrange alongside boiled egg, hummus, and crisp veggies in a container.'] },
  { id: 'r9', title: 'Warm Lentil & Roasted Veggie Bowl', cat: 'Easy Lunches', slot: 'Lunch', tags: ['Vegetarian', 'Dairy-Free', 'Budget-Friendly'], time: '15 min', servings: 1, cal: 340, p: 20, c: 46, f: 8, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', ingredients: ['1 cup cooked lentils', '1 cup steamed broccoli', '1/4 avocado', '1 tbsp tahini lemon dressing'], steps: ['Warm lentils and broccoli together.', 'Top with sliced avocado and drizzle with tahini dressing.'] },
  { id: 'r10', title: 'Crispy Tofu & Edamame Sesame Salad', cat: 'Easy Lunches', slot: 'Lunch', tags: ['Vegetarian', 'Dairy-Free'], time: '20 min', servings: 1, cal: 350, p: 26, c: 21, f: 17, img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', ingredients: ['4 oz extra-firm tofu cubed', '1/2 cup shelled edamame', '2 cups shredded cabbage & greens', '1 tbsp sesame ginger dressing'], steps: ['Pan-sear or air-fry tofu cubes until lightly golden.', 'Toss greens, edamame, and tofu with sesame dressing.'] },

  // Healthy Dinners
  { id: 'r11', title: 'Herb-Baked Salmon & Garlic Asparagus', cat: 'Healthy Dinners', slot: 'Dinner', tags: ['Dairy-Free', 'High-Protein'], time: '20 min', servings: 1, cal: 410, p: 32, c: 12, f: 25, img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz Atlantic salmon fillet', '1 cup asparagus spears', '1 tsp olive oil', 'Lemon slices, dill, garlic'], steps: ['Preheat oven to 400°F.', 'Arrange salmon and asparagus on a lined baking sheet, drizzle with olive oil and seasonings.', 'Bake for 14–16 minutes until salmon flakes easily.'] },
  { id: 'r12', title: 'Sheet Pan Chicken & Sweet Potato', cat: 'Healthy Dinners', slot: 'Dinner', tags: ['Dairy-Free', 'Budget-Friendly'], time: '25 min', servings: 1, cal: 400, p: 35, c: 34, f: 12, img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz chicken breast cubed', '1 medium sweet potato cubed', '1 cup broccoli florets', '1 tbsp olive oil & paprika'], steps: ['Toss chicken and diced sweet potato with olive oil and paprika.', 'Bake at 400°F for 20 minutes, adding broccoli for the final 10 minutes.'] },
  { id: 'r13', title: 'Lean Turkey Zucchini Skillet', cat: 'Healthy Dinners', slot: 'Dinner', tags: ['Dairy-Free', 'Quick'], time: '15 min', servings: 1, cal: 340, p: 31, c: 14, f: 17, img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz 93/7 ground turkey', '1 medium zucchini sliced', '1/2 cup marinara sauce', 'Italian seasoning'], steps: ['Brown ground turkey in a skillet over medium heat.', 'Add zucchini and cook until tender.', 'Stir in marinara and Italian herbs; simmer 3 minutes.'] },
  { id: 'r14', title: 'Garlic Butter Shrimp & Zucchini Noodles', cat: 'Healthy Dinners', slot: 'Dinner', tags: ['Quick', 'High-Protein'], time: '12 min', servings: 1, cal: 280, p: 30, c: 10, f: 13, img: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz raw shrimp peeled', '2 cups zucchini noodles', '1 tbsp light butter or olive oil', '2 cloves garlic minced', 'Lemon juice'], steps: ['Sauté garlic in butter for 30 seconds.', 'Add shrimp and cook 3 minutes until pink.', 'Toss in zucchini noodles for 1–2 minutes until just tender.'] },
  { id: 'r15', title: 'Black Bean & Tofu Taco Bowl', cat: 'Healthy Dinners', slot: 'Dinner', tags: ['Vegetarian', 'Dairy-Free', 'Budget-Friendly'], time: '15 min', servings: 1, cal: 380, p: 24, c: 42, f: 12, img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', ingredients: ['4 oz crumbled extra-firm tofu', '1/2 cup black beans', '1/4 cup salsa', '1/4 avocado', 'Taco seasoning'], steps: ['Sauté crumbled tofu with taco seasoning for 5 minutes.', 'Add black beans until warmed through.', 'Serve over lettuce topped with salsa and avocado.'] },

  // Protein Snacks
  { id: 'r16', title: 'Apple Slices & Almond Butter + Cheese', cat: 'Protein Snacks', slot: 'Snack', tags: ['Vegetarian', 'Quick'], time: '3 min', servings: 1, cal: 240, p: 11, c: 24, f: 13, img: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=600&q=80', ingredients: ['1 medium apple sliced', '1 tbsp almond butter', '1 mozzarella string cheese'], steps: ['Slice apple and pair with almond butter for dipping.', 'Enjoy string cheese on the side for a balanced protein boost.'] },
  { id: 'r17', title: 'Cottage Cheese & Cucumber Cracker Bites', cat: 'Protein Snacks', slot: 'Snack', tags: ['Vegetarian', 'Quick'], time: '5 min', servings: 1, cal: 165, p: 16, c: 12, f: 5, img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80', ingredients: ['1/2 cup 2% cottage cheese', '1/2 cup sliced cucumber', 'Everything bagel seasoning'], steps: ['Spoon cottage cheese over crisp cucumber rounds.', 'Sprinkle lightly with everything bagel seasoning.'] },
  { id: 'r18', title: 'Roasted Edamame Crunch Cup', cat: 'Protein Snacks', slot: 'Snack', tags: ['Vegetarian', 'Dairy-Free', 'Budget-Friendly'], time: '2 min', servings: 1, cal: 150, p: 14, c: 11, f: 6, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', ingredients: ['3/4 cup shelled edamame', 'Pinch of sea salt & garlic powder'], steps: ['Microwave frozen shelled edamame for 2 minutes.', 'Season with sea salt and garlic powder.'] },
  { id: 'r19', title: 'Turkey Roll-Ups with Cream Cheese', cat: 'Protein Snacks', slot: 'Snack', tags: ['Quick', 'High-Protein'], time: '3 min', servings: 1, cal: 160, p: 20, c: 2, f: 8, img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80', ingredients: ['3 oz sliced turkey breast', '1 tbsp whipped cream cheese', '3 cucumber spears'], steps: ['Spread cream cheese on turkey slices.', 'Place cucumber spear on edge and roll tightly.'] },
  { id: 'r20', title: 'Hard-Boiled Eggs & Berries Plate', cat: 'Protein Snacks', slot: 'Snack', tags: ['Vegetarian', 'Dairy-Free', 'Quick'], time: '2 min', servings: 1, cal: 190, p: 13, c: 11, f: 10, img: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=600&q=80', ingredients: ['2 hard-boiled eggs', '1/2 cup fresh blueberries', 'Pinch of black pepper'], steps: ['Peel and halve eggs, season with pepper.', 'Pair with fresh blueberries.'] },

  // Smoothies
  { id: 'r21', title: 'Vanilla Berry Protein Smoothie', cat: 'Smoothies', slot: 'Snack', tags: ['Vegetarian', 'Quick'], time: '3 min', servings: 1, cal: 260, p: 28, c: 26, f: 4, img: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', ingredients: ['1 scoop vanilla whey protein', '3/4 cup frozen mixed berries', '1 cup unsweetened almond milk', 'Handful of spinach'], steps: ['Add all ingredients to a blender.', 'Blend on high for 45 seconds until smooth.'] },
  { id: 'r22', title: 'Iced Coffee Mocha Protein Shake', cat: 'Smoothies', slot: 'Breakfast', tags: ['Quick', 'High-Protein'], time: '2 min', servings: 1, cal: 190, p: 30, c: 6, f: 3, img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80', ingredients: ['1 bottle Fairlife chocolate/vanilla shake', '1 shot espresso or 1/2 cup cold brew', 'Ice cubes'], steps: ['Fill a tall glass with ice.', 'Pour in cold brew and top with the protein shake.'] },
  { id: 'r23', title: 'Peanut Butter Banana Recovery Smoothie', cat: 'Smoothies', slot: 'Snack', tags: ['Vegetarian', 'Dairy-Free'], time: '3 min', servings: 1, cal: 310, p: 25, c: 30, f: 11, img: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', ingredients: ['1 scoop plant protein powder', '1/2 frozen banana', '1 tbsp natural peanut butter', '1 cup almond milk'], steps: ['Blend all ingredients until creamy and frothy.'] },
  { id: 'r24', title: 'Green Ginger Gut-Friendly Smoothie', cat: 'Smoothies', slot: 'Snack', tags: ['Vegetarian', 'Dairy-Free'], time: '4 min', servings: 1, cal: 215, p: 23, c: 22, f: 4, img: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=600&q=80', ingredients: ['1 scoop vanilla plant protein', '1 cup spinach', '1/2 cup frozen pineapple', 'Small pinch grated ginger', '1 cup water'], steps: ['Blend spinach and water first, then add remaining ingredients and blend smooth.'] },

  // Quick Meals & Budget-Friendly
  { id: 'r25', title: '5-Minute Warm Chicken Bone Broth Bowl', cat: 'Quick Meals', slot: 'Lunch', tags: ['Dairy-Free', 'Quick'], time: '5 min', servings: 1, cal: 210, p: 32, c: 4, f: 6, img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80', ingredients: ['1.5 cups chicken bone broth', '3 oz shredded rotisserie chicken', '1 cup baby spinach', 'Dash of turmeric & ginger'], steps: ['Warm bone broth on stove or microwave.', 'Stir in shredded chicken, fresh spinach, and gentle spices.'] },
  { id: 'r26', title: 'Egg & Black Bean Breakfast Quesadilla', cat: 'Budget-Friendly Meals', slot: 'Breakfast', tags: ['Vegetarian', 'Budget-Friendly'], time: '10 min', servings: 1, cal: 340, p: 22, c: 31, f: 14, img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80', ingredients: ['2 eggs scrambled', '1/4 cup black beans', '2 tbsp shredded mozzarella', '1 small whole wheat tortilla'], steps: ['Fill tortilla with scrambled eggs, beans, and cheese.', 'Toast in a skillet 2 minutes per side until golden.'] },
  { id: 'r27', title: 'Simple Baked Cod & Green Beans', cat: 'Budget-Friendly Meals', slot: 'Dinner', tags: ['Dairy-Free', 'Quick'], time: '15 min', servings: 1, cal: 260, p: 30, c: 12, f: 9, img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz cod fillet', '1.5 cups green beans', '1.5 tsp olive oil', 'Lemon pepper seasoning'], steps: ['Place cod and green beans on a baking sheet.', 'Brush with olive oil, season, and bake at 400°F for 12–15 minutes.'] },
  { id: 'r28', title: 'Caprese Chicken Breast (One Pan)', cat: 'Quick Meals', slot: 'Dinner', tags: ['High-Protein', 'Quick'], time: '15 min', servings: 1, cal: 370, p: 38, c: 9, f: 18, img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80', ingredients: ['5 oz thin chicken breast', '1 oz fresh mozzarella', '3 cherry tomatoes halved', 'Fresh basil & balsamic glaze'], steps: ['Sear chicken in a skillet 4–5 minutes per side.', 'Top with mozzarella and tomatoes, cover 1 minute to melt, drizzle with balsamic.'] },
  { id: 'r29', title: 'Savory Cottage Cheese Bowl with Egg', cat: 'Quick Meals', slot: 'Lunch', tags: ['Vegetarian', 'Quick'], time: '7 min', servings: 1, cal: 295, p: 28, c: 11, f: 15, img: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=600&q=80', ingredients: ['3/4 cup 2% cottage cheese', '1 soft-boiled egg', '1/2 cup cherry tomatoes', '1/4 avocado sliced'], steps: ['Scoop cottage cheese into a bowl.', 'Top with sliced egg, tomatoes, avocado, salt, and pepper.'] },
  { id: 'r30', title: 'Budget Lentil & Egg Skillet', cat: 'Budget-Friendly Meals', slot: 'Dinner', tags: ['Vegetarian', 'Dairy-Free', 'Budget-Friendly'], time: '12 min', servings: 1, cal: 355, p: 24, c: 39, f: 11, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', ingredients: ['1 cup cooked lentils', '2 large eggs', '1 cup spinach', 'Garlic powder & paprika'], steps: ['Warm lentils with spinach and spices in a skillet.', 'Make two wells, crack eggs inside, cover until set.'] },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const EBOOK_CHAPTERS = [
  { num: 1, title: 'Welcome to Your GLP-1 Nutrition Journey', summary: 'Why gentle, nutrient-dense habits matter more than perfection while using GLP-1 medications.', points: ['Focus on nourishment, not restriction.', 'Celebrate small daily wins like protein and hydration.', 'Partner closely with your prescribing clinician.'] },
  { num: 2, title: 'Understanding Your Nutritional Needs', summary: 'When appetite decreases, every bite carries greater nutritional value.', points: ['Prioritize vitamins, minerals, protein, and fiber.', 'Notice hunger and fullness cues without forcing large meals.', 'Use tracking as an educational awareness tool, not a rigid rulebook.'] },
  { num: 3, title: 'Protein: Building Better Eating Habits', summary: 'Why adequate protein supports lean muscle maintenance and long-term strength.', points: ['Aim for protein first at each meal.', 'Spread protein evenly across 3–4 smaller meals or shakes.', 'Keep easy options like Greek yogurt, cottage cheese, and rotisserie chicken on hand.'] },
  { num: 4, title: 'Calories and Energy Explained', summary: 'A clear, stress-free explanation of BMR, TDEE, and energy balance.', points: ['BMR is the energy your body uses at complete rest.', 'TDEE accounts for your daily movement and exercise.', 'Avoid aggressive very low-calorie diets unless medically supervised.'] },
  { num: 5, title: 'Creating Balanced Meals', summary: 'The simple GLP-1 Plate Method: protein, colorful produce, fiber, and healthy fats.', points: ['Start with 20–30g of protein.', 'Add gentle, digestible fruits or vegetables.', 'Include small portions of whole grains and healthy fats for steady energy.'] },
  { num: 6, title: 'Hydration and Fiber', summary: 'Simple strategies to support digestion, comfort, and daily energy.', points: ['Sip water steadily throughout the day instead of chugging at meals.', 'Consider electrolytes if advised by your clinician.', 'Increase fiber gradually alongside water to support digestive comfort.'] },
  { num: 7, title: 'Meal Planning Made Simple', summary: 'How a repeatable 7-day framework removes decision fatigue.', points: ['Rotate 2–3 favorite breakfasts you genuinely enjoy.', 'Batch-cook one or two lean proteins each week.', 'Keep backup 5-minute meals for low-appetite or busy days.'] },
  { num: 8, title: 'Grocery Shopping Strategies', summary: 'Navigate American grocery stores efficiently with a protein-first list.', points: ['Shop the perimeter for lean proteins, dairy, and fresh produce.', 'Stock pantry staples: canned tuna, lentils, oats, bone broth, and frozen berries.', 'Use the auto-generated Smart Grocery List to avoid impulse buys.'] },
  { num: 9, title: 'Movement and Muscle Maintenance', summary: 'Beginner-friendly strength and gentle movement to protect mobility and confidence.', points: ['Walking after meals supports digestion and steady energy.', '2–3 short resistance sessions per week help maintain muscle.', 'Start where you are—consistency beats intensity.'] },
  { num: 10, title: 'Building Sustainable Long-Term Habits', summary: 'Turning temporary routines into a calm, resilient lifestyle you can keep.', points: ['Track habits, not just the scale.', 'Prepare thoughtful questions for every healthcare appointment.', 'Focus on progress, self-compassion, and long-term well-being.'] },
];

const WELLNESS_TOPICS = [
  { title: 'Nutrition on GLP-1', desc: 'Focus on nutrient density first. Smaller portions mean choosing protein, colorful produce, and healthy fats that give your body essential fuel without overwhelming your stomach.' },
  { title: 'Protein & Muscle Maintenance', desc: 'Eating protein first at every meal helps preserve lean muscle mass alongside healthy weight management.' },
  { title: 'Smaller, Balanced Meals', desc: 'Eating slowly, chewing thoroughly, and spacing 3–4 smaller meals through the day can improve comfort and fullness cues.' },
  { title: 'Hydration Habits', desc: 'Carry a reusable bottle and sip steadily between meals. Hydration needs vary individually based on body size, activity, and climate.' },
  { title: 'Fiber & Digestive Health', desc: 'Introduce fiber gently—berries, oats, chia seeds, and cooked vegetables paired with water support comfortable digestion.' },
  { title: 'Gentle Physical Activity', desc: 'Short 10–15 minute walks and beginner-friendly bodyweight resistance exercises support energy, mood, and muscle maintenance.' },
  { title: 'Sustainable Routines', desc: 'Rely on repeatable habits rather than willpower. Celebrate showing up consistently 4–6 days a week.' },
  { title: 'Preparing for Healthcare Visits', desc: 'Bring your protein averages, hydration notes, and symptom journal to appointments so your clinician can give personalized guidance.' },
];

const HABIT_CHALLENGE_30 = Array.from({ length: 30 }, (_, i) => {
  const habits = [
    'Eat 20g+ protein at breakfast', 'Include a colorful vegetable at lunch', 'Try a new high-protein snack',
    'Pause halfway through dinner to check fullness', 'Prep tomorrow’s protein option tonight', 'Pair fruit with protein or healthy fat',
  ];
  const hydrations = [
    'Start your morning with 12 oz water', 'Sip water between meals today', 'Finish a full water bottle by 2 PM',
    'Add lemon or cucumber to your water', 'Refill your bottle before afternoon errands',
  ];
  const movements = [
    '10-minute gentle walk after lunch', '5 minutes of light morning stretching', '10 bodyweight squats or wall push-ups',
    '15-minute relaxed evening stroll', 'Gentle mobility flow for shoulders & hips',
  ];
  return {
    day: i + 1,
    nutrition: habits[i % habits.length],
    hydration: hydrations[i % hydrations.length],
    movement: movements[i % movements.length],
  };
});

// ---------------------------------------------------------------------------
// 3. DEFAULT SAMPLE STATE (Clearly labeled so users can reset anytime)
// ---------------------------------------------------------------------------
const DEFAULT_PROFILE = {
  name: 'Sarah M.',
  age: 42,
  sex: 'female',
  heightCm: 165,
  weightLbs: 186,
  goalWeightLbs: 155,
  activityLevel: 'lightly_active',
  diet: 'Standard',
  allergies: 'None',
  dislikes: 'Cilantro',
  mealsPerDay: 3,
  clinicianCal: '',
  clinicianProtein: '',
  hydrationGoalOz: 64,
  proteinFactor: 0.65, // g per lb educational range (0.55 - 0.75)
};

const createInitialMealPlan = () => {
  const plan = {};
  DAYS.forEach((day, di) => {
    plan[day] = {
      Breakfast: { recipeId: RECIPES[di % 5].id, portion: 1 },
      Lunch: { recipeId: RECIPES[5 + (di % 5)].id, portion: 1 },
      Dinner: { recipeId: RECIPES[10 + (di % 5)].id, portion: 1 },
      Snack: { recipeId: RECIPES[15 + (di % 5)].id, portion: 1 },
    };
  });
  return plan;
};

const INITIAL_PROTEIN_LOG = [
  { id: 'pl1', name: 'Berry Protein Greek Yogurt Bowl', cal: 310, p: 29, c: 32, f: 7, time: '8:15 AM' },
  { id: 'pl2', name: 'Fairlife Nutrition Plan Shake', cal: 150, p: 30, c: 4, f: 2.5, time: '12:30 PM' },
];

const INITIAL_WEIGHT_LOG = [
  { id: 'w1', date: '2026-11-24', weight: 192.4, waist: 38.5, note: 'Starting my nutrition companion!' },
  { id: 'w2', date: '2026-12-01', weight: 190.8, waist: 38.0, note: 'Hit protein target 5/7 days.' },
  { id: 'w3', date: '2026-12-08', weight: 189.2, waist: 37.8, note: 'Feeling steadier energy with walks.' },
  { id: 'w4', date: '2026-12-15', weight: 187.5, waist: 37.4, note: 'Loved the salmon sheet pan meal.' },
  { id: 'w5', date: '2026-12-22', weight: 186.0, waist: 37.0, note: 'Consistent hydration this week.' },
];

const INITIAL_JOURNAL = [
  { id: 'j1', date: '2026-12-20', meal: 'Turkey Zucchini Skillet', tolerance: 'Great', energy: 'Steady', note: 'Smaller portion felt very comfortable and kept me satisfied.' },
  { id: 'j2', date: '2026-12-21', meal: 'Iced Coffee Protein Shake', tolerance: 'Good', energy: 'High', note: 'Easy to sip slowly in the morning.' },
];

// ---------------------------------------------------------------------------
// 4. HELPER FUNCTIONS: Mifflin-St Jeor, Grocery Generation, Charts
// ---------------------------------------------------------------------------
const ACTIVITY_MULTIPLIERS = {
  sedentary: { label: 'Sedentary (desk job, little exercise)', mult: 1.2 },
  lightly_active: { label: 'Lightly Active (light exercise 1–3 days/wk)', mult: 1.375 },
  moderately_active: { label: 'Moderately Active (moderate 3–5 days/wk)', mult: 1.55 },
  very_active: { label: 'Very Active (hard exercise 6–7 days/wk)', mult: 1.725 },
};

function calculateBMR(profile) {
  const weightKg = (Number(profile.weightLbs) || 180) * 0.453592;
  const heightCm = Number(profile.heightCm) || 165;
  const age = Number(profile.age) || 40;
  // Mifflin-St Jeor equation
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(profile.sex === 'male' ? base + 5 : base - 161);
}

function calculateTDEE(profile) {
  const bmr = calculateBMR(profile);
  const mult = ACTIVITY_MULTIPLIERS[profile.activityLevel]?.mult || 1.375;
  return Math.round(bmr * mult);
}

function categorizeIngredient(text) {
  const t = text.toLowerCase();
  if (/chicken|turkey|salmon|shrimp|tuna|cod|egg|tofu|yogurt|cottage|feta|mozzarella|cheese|broth|beef|protein/.test(t)) return 'Proteins & Dairy';
  if (/spinach|berry|berries|strawberry|blueberry|apple|banana|avocado|broccoli|asparagus|cucumber|tomato|zucchini|pepper|sweet potato|carrot|celery|lemon|greens|cabbage|pineapple|ginger/.test(t)) return 'Produce';
  if (/oats|quinoa|lentil|beans|bread|tortilla|chia|almond|peanut|tahini|oil|mayo|marinara|salsa|honey|seasoning|spice|pepper|salt/.test(t)) return 'Pantry & Grains';
  return 'Frozen & Other';
}

// Clean Responsive SVG Line Chart for Weight/Progress
function ProgressLineChart({ data, color = '#5C7C66' }) {
  if (!data || data.length < 2) {
    return (
      <div className="h-44 flex items-center justify-center text-sm text-[#6B7268] bg-[#F8F6F1] rounded-xl border border-[#EAE4D8]">
        Add at least 2 entries to view your trend chart.
      </div>
    );
  }
  const sorted = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
  const weights = sorted.map((d) => Number(d.weight));
  const minW = Math.floor(Math.min(...weights) - 2);
  const maxW = Math.ceil(Math.max(...weights) + 2);
  const range = Math.max(maxW - minW, 1);

  const width = 600;
  const height = 180;
  const padX = 44;
  const padY = 24;

  const points = sorted.map((d, i) => {
    const x = padX + (i / (sorted.length - 1)) * (width - padX * 2);
    const y = height - padY - ((Number(d.weight) - minW) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48">
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const y = padY + t * (height - padY * 2);
          const val = Math.round(maxW - t * range);
          return (
            <g key={i}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#EAE4D8" strokeDasharray="4 4" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6B7268">{val}</text>
            </g>
          );
        })}
        <polyline fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
            <text x={p.x} y={height - 4} textAnchor="middle" fontSize="10" fill="#6B7268">
              {p.date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. MAIN APP COMPONENT
// ---------------------------------------------------------------------------
export default function App() {
  // Navigation & Auth State
  const [user, setUser] = useState(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSampleMode, setIsSampleMode] = useState(true);
  const [toast, setToast] = useState('');

  // Core App Data State
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [proteinLog, setProteinLog] = useState(INITIAL_PROTEIN_LOG);
  const [waterOz, setWaterOz] = useState(40);
  const [dailyChecklist, setDailyChecklist] = useState({
    proteinFirst: true,
    hydration: false,
    balancedMeal: true,
    gentleWalk: false,
    mindfulPace: false,
  });
  const [mealPlan, setMealPlan] = useState(createInitialMealPlan);
  const [favorites, setFavorites] = useState(['r1', 'r6', 'r11']);
  const [groceryItems, setGroceryItems] = useState([]);
  const [weightLog, setWeightLog] = useState(INITIAL_WEIGHT_LOG);
  const [habitCompleted, setHabitCompleted] = useState([1, 2, 3, 4, 5, 6, 7]);
  const [journalEntries, setJournalEntries] = useState(INITIAL_JOURNAL);
  const [chapterChecks, setChapterChecks] = useState({});
  const [selectedChapter, setSelectedChapter] = useState(0);

  // Local Form / Filter States
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [foodSearch, setFoodSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState(FOOD_DATABASE[0]);
  const [foodMultiplier, setFoodMultiplier] = useState(1);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeCat, setRecipeCat] = useState('All');
  const [recipeDiet, setRecipeDiet] = useState('All');
  const [activeRecipeModal, setActiveRecipeModal] = useState(null);
  const [newProteinEntry, setNewProteinEntry] = useState({ name: '', p: '', cal: '', c: '', f: '' });
  const [customGrocery, setCustomGrocery] = useState('');
  const [customWater, setCustomWater] = useState('');
  const [newWeight, setNewWeight] = useState({ date: new Date().toISOString().slice(0, 10), weight: '', waist: '', note: '' });
  const [newJournal, setNewJournal] = useState({ date: new Date().toISOString().slice(0, 10), meal: '', tolerance: 'Good', energy: 'Steady', note: '' });

  // Helper to show sleek non-blocking notification toast
  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // --- FIREBASE AUTH (Rule 3: Auth first before Firestore queries) ---
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.warn('Auth preview fallback active:', e);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // --- FIREBASE SYNC (Rule 1: Strict user-isolated path) ---
  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'companionState', 'main');
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.profile) setProfile(data.profile);
          if (data.proteinLog) setProteinLog(data.proteinLog);
          if (typeof data.waterOz === 'number') setWaterOz(data.waterOz);
          if (data.dailyChecklist) setDailyChecklist(data.dailyChecklist);
          if (data.mealPlan) setMealPlan(data.mealPlan);
          if (data.favorites) setFavorites(data.favorites);
          if (data.groceryItems) setGroceryItems(data.groceryItems);
          if (data.weightLog) setWeightLog(data.weightLog);
          if (data.habitCompleted) setHabitCompleted(data.habitCompleted);
          if (data.journalEntries) setJournalEntries(data.journalEntries);
          if (data.isSampleMode !== undefined) setIsSampleMode(data.isSampleMode);
        }
      },
      (err) => console.warn('Firestore snapshot warning:', err)
    );
    return () => unsub();
  }, [user]);

  const persistState = async (patch) => {
    if (!user || !db) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'companionState', 'main');
      await setDoc(docRef, { ...patch, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (e) {
      console.warn('Persist skipped:', e);
    }
  };

  // Derived Nutritional Targets
  const bmr = useMemo(() => calculateBMR(profile), [profile]);
  const tdee = useMemo(() => calculateTDEE(profile), [profile]);
  const targetCalories = profile.clinicianCal ? Number(profile.clinicianCal) : Math.max(1400, tdee - 300);
  const estimatedProtein = Math.round((Number(profile.weightLbs) || 180) * (Number(profile.proteinFactor) || 0.65));
  const targetProtein = profile.clinicianProtein ? Number(profile.clinicianProtein) : estimatedProtein;

  const totals = useMemo(() => {
    return proteinLog.reduce(
      (acc, item) => ({
        cal: acc.cal + (Number(item.cal) || 0),
        p: acc.p + (Number(item.p) || 0),
        c: acc.c + (Number(item.c) || 0),
        f: acc.f + (Number(item.f) || 0),
      }),
      { cal: 0, p: 0, c: 0, f: 0 }
    );
  }, [proteinLog]);

  const proteinPct = Math.min(100, Math.round((totals.p / Math.max(targetProtein, 1)) * 100));
  const calPct = Math.min(100, Math.round((totals.cal / Math.max(targetCalories, 1)) * 100));
  const waterPct = Math.min(100, Math.round((waterOz / Math.max(Number(profile.hydrationGoalOz) || 64, 1)) * 100));
  const checklistDone = Object.values(dailyChecklist).filter(Boolean).length;

  // Auto-generate grocery list from current 7-day meal plan
  const syncGroceryFromPlan = () => {
    const map = new Map();
    DAYS.forEach((day) => {
      SLOTS.forEach((slot) => {
        const entry = mealPlan[day]?.[slot];
        const recipe = RECIPES.find((r) => r.id === entry?.recipeId);
        if (recipe) {
          recipe.ingredients.forEach((ing) => {
            const key = ing.toLowerCase();
            if (!map.has(key)) {
              map.set(key, {
                id: 'g-' + Math.random().toString(36).slice(2, 9),
                name: ing,
                category: categorizeIngredient(ing),
                checked: false,
              });
            }
          });
        }
      });
    });
    const list = Array.from(map.values());
    setGroceryItems(list);
    persistState({ groceryItems: list });
    notify('Grocery list synced from your 7-day meal plan!');
  };

  // Initialize grocery list once if empty
  useEffect(() => {
    if (groceryItems.length === 0) {
      syncGroceryFromPlan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Actions
  const addProteinLogItem = (item) => {
    const entry = {
      id: 'pl-' + Date.now(),
      name: item.name,
      cal: Math.round(Number(item.cal) || 0),
      p: Math.round(Number(item.p) || 0),
      c: Math.round(Number(item.c) || 0),
      f: Math.round(Number(item.f) || 0),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const next = [entry, ...proteinLog];
    setProteinLog(next);
    setIsSampleMode(false);
    persistState({ proteinLog: next, isSampleMode: false });
    notify(`Added ${entry.name} (${entry.p}g protein)`);
  };

  const removeProteinLogItem = (id) => {
    const next = proteinLog.filter((i) => i.id !== id);
    setProteinLog(next);
    persistState({ proteinLog: next });
  };

  const updateWater = (amount) => {
    const next = Math.max(0, waterOz + amount);
    setWaterOz(next);
    setIsSampleMode(false);
    persistState({ waterOz: next, isSampleMode: false });
  };

  const toggleFavorite = (id) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    persistState({ favorites: next });
  };

  const generateWeeklyPlan = (dietFilter) => {
    const pool = RECIPES.filter((r) => dietFilter === 'Standard' || r.tags.includes(dietFilter));
    const safePool = pool.length >= 4 ? pool : RECIPES;
    const nextPlan = {};
    DAYS.forEach((day, di) => {
      nextPlan[day] = {};
      SLOTS.forEach((slot, si) => {
        const slotPool = safePool.filter((r) => r.slot === slot);
        const pickFrom = slotPool.length ? slotPool : safePool;
        const chosen = pickFrom[(di + si) % pickFrom.length];
        nextPlan[day][slot] = { recipeId: chosen.id, portion: 1 };
      });
    });
    setMealPlan(nextPlan);
    persistState({ mealPlan: nextPlan });
    notify(`Generated a fresh ${dietFilter} 7-day meal plan!`);
  };

  const replaceMealSlot = (day, slot) => {
    const currentId = mealPlan[day]?.[slot]?.recipeId;
    const pool = RECIPES.filter((r) => r.slot === slot && r.id !== currentId);
    const pick = pool[Math.floor(Math.random() * pool.length)] || RECIPES[0];
    const next = {
      ...mealPlan,
      [day]: { ...mealPlan[day], [slot]: { recipeId: pick.id, portion: 1 } },
    };
    setMealPlan(next);
    persistState({ mealPlan: next });
    notify(`Replaced ${day} ${slot} with ${pick.title}`);
  };

  const updatePortion = (day, slot, portion) => {
    const next = {
      ...mealPlan,
      [day]: { ...mealPlan[day], [slot]: { ...mealPlan[day][slot], portion: Number(portion) } },
    };
    setMealPlan(next);
    persistState({ mealPlan: next });
  };

  const toggleHabitDay = (day) => {
    const next = habitCompleted.includes(day)
      ? habitCompleted.filter((d) => d !== day)
      : [...habitCompleted, day].sort((a, b) => a - b);
    setHabitCompleted(next);
    setIsSampleMode(false);
    persistState({ habitCompleted: next, isSampleMode: false });
  };

  const resetToFreshStart = () => {
    setProteinLog([]);
    setWaterOz(0);
    setDailyChecklist({ proteinFirst: false, hydration: false, balancedMeal: false, gentleWalk: false, mindfulPace: false });
    setIsSampleMode(false);
    persistState({ proteinLog: [], waterOz: 0, isSampleMode: false });
    notify('Cleared sample logs. Ready for your personal tracking!');
  };

  // Filtered Foods & Recipes
  const filteredFoods = useMemo(
    () => FOOD_DATABASE.filter((f) => f.name.toLowerCase().includes(foodSearch.toLowerCase()) || f.cat.toLowerCase().includes(foodSearch.toLowerCase())),
    [foodSearch]
  );

  const filteredRecipes = useMemo(() => {
    return RECIPES.filter((r) => {
      const matchSearch = r.title.toLowerCase().includes(recipeSearch.toLowerCase()) || r.ingredients.some((i) => i.toLowerCase().includes(recipeSearch.toLowerCase()));
      const matchCat = recipeCat === 'All' || r.cat === recipeCat;
      const matchDiet = recipeDiet === 'All' || (recipeDiet === 'Favorites' ? favorites.includes(r.id) : r.tags.includes(recipeDiet));
      return matchSearch && matchCat && matchDiet;
    });
  }, [recipeSearch, recipeCat, recipeDiet, favorites]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'calories', label: 'Calorie Calculator', icon: Calculator },
    { id: 'protein', label: 'Protein Tracker', icon: Beef },
    { id: 'planner', label: '7-Day Meal Planner', icon: Calendar },
    { id: 'foods', label: 'Food Database', icon: Search },
    { id: 'hydration', label: 'Hydration', icon: Droplets },
    { id: 'progress', label: 'Weight & Progress', icon: TrendingUp },
    { id: 'recipes', label: 'Recipe Library (30+)', icon: Utensils },
    { id: 'grocery', label: 'Smart Grocery List', icon: ShoppingCart },
    { id: 'wellness', label: 'Wellness & Journal', icon: Activity },
    { id: 'challenge', label: '30-Day Challenge', icon: Award },
    { id: 'ebook', label: 'Digital Guide (10 Ch.)', icon: BookOpen },
    { id: 'profile', label: 'Profile & Access', icon: User },
  ];

  // -------------------------------------------------------------------------
  // 6. WELCOME SCREEN (Brand Entry / Interactive Preview)
  // -------------------------------------------------------------------------
  if (showWelcome) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] text-[#2B3E32] font-sans flex flex-col">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&display=swap');
          .font-editorial { font-family: 'Playfair Display', Georgia, serif; }
        `}</style>
        <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#5C7C66] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#5C7C66]">GLP-1 Success Blueprint</div>
              <div className="font-editorial text-lg font-semibold leading-tight">Smart Nutrition Companion</div>
            </div>
          </div>
          <a
            href="https://www.glp-1successbluprint.com/"
            target="_blank"
            rel="noreferrer"
            className="text-xs sm:text-sm font-medium text-[#4A6854] hover:underline hidden sm:inline"
          >
            glp-1successbluprint.com
          </a>
        </header>

        <main className="flex-1 max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D8] text-[#2B3E32] text-xs font-semibold tracking-wide mb-6">
              <ShieldCheck className="w-4 h-4 text-[#5C7C66]" /> Premium Interactive Digital Toolkit
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#2B3E32] leading-tight mb-6">
              Calm, Practical Nutrition Support for Your GLP-1 Journey.
            </h1>
            <p className="text-base sm:text-lg text-[#4E5A52] leading-relaxed mb-8">
              More than an ebook—your interactive companion with personalized calorie and protein calculators, a 7-day meal planner, 30+ high-protein recipes, smart grocery lists, a 30-day habit challenge, and a 10-chapter digital guide.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setShowWelcome(false)}
                className="px-7 py-4 rounded-xl bg-[#5C7C66] hover:bg-[#4A6854] text-white font-semibold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                Explore Interactive Preview <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setActiveTab('profile');
                  setShowWelcome(false);
                }}
                className="px-7 py-4 rounded-xl bg-white hover:bg-[#EAE4D8]/60 text-[#2B3E32] border border-[#D8D0C0] font-semibold transition cursor-pointer"
              >
                Personalize My Profile
              </button>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 pt-6 border-t border-[#EAE4D8]">
              <div>
                <div className="font-editorial text-2xl font-bold text-[#5C7C66]">30+</div>
                <div className="text-xs text-[#6B7268]">Original Recipes</div>
              </div>
              <div>
                <div className="font-editorial text-2xl font-bold text-[#5C7C66]">10</div>
                <div className="text-xs text-[#6B7268]">Guide Chapters</div>
              </div>
              <div>
                <div className="font-editorial text-2xl font-bold text-[#5C7C66]">30-Day</div>
                <div className="text-xs text-[#6B7268]">Habit Challenge</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
              <img
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80"
                alt="Healthy balanced GLP-1 meal bowl"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="p-6 bg-white flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#5C7C66]">Today’s Focus</div>
                  <div className="font-editorial text-xl font-semibold">Protein-First Balanced Meals</div>
                </div>
                <div className="px-4 py-2 rounded-xl bg-[#F8F6F1] text-center">
                  <div className="text-xs text-[#6B7268]">Sample Target</div>
                  <div className="font-bold text-[#2B3E32]">120g Protein</div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="max-w-6xl mx-auto px-6 py-6 text-center text-xs text-[#6B7268] border-t border-[#EAE4D8]">
          <strong>Educational Disclaimer:</strong> The GLP-1 Smart Nutrition Companion is an educational wellness tool. Nutritional values are estimates. It does not diagnose medical conditions, recommend medication doses, or prescribe aggressive diets. Always consult your healthcare professional before making dietary changes.
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 7. MAIN APPLICATION LAYOUT
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#2B3E32] font-sans flex flex-col lg:flex-row">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&display=swap');
        .font-editorial { font-family: 'Playfair Display', Georgia, serif; }
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-[#2B3E32] text-white px-5 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-[#A3C1AD]" /> {toast}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-white border-r border-[#EAE4D8] sticky top-0 h-screen no-print">
        <div className="p-6 border-b border-[#EAE4D8]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#5C7C66] flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#5C7C66]">GLP-1 Success Blueprint</div>
              <div className="font-editorial text-base font-semibold leading-tight">Nutrition Companion</div>
            </div>
          </div>
          <div className="flex items-center justify-between bg-[#F8F6F1] px-3 py-2 rounded-xl text-xs">
            <span className="font-medium truncate">Hi, {profile.name}</span>
            {isSampleMode && (
              <span className="px-2 py-0.5 rounded-full bg-[#EAE4D8] text-[#4A6854] font-semibold text-[10px]">Sample</span>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#5C7C66] text-white shadow-sm'
                    : 'text-[#4E5A52] hover:bg-[#F8F6F1] hover:text-[#2B3E32]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EAE4D8]">
          <button
            onClick={() => setShowWelcome(true)}
            className="w-full flex items-center justify-center gap-2 text-xs text-[#6B7268] hover:text-[#2B3E32] py-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Back to Welcome Screen
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#EAE4D8] px-4 py-3 flex items-center justify-between no-print">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#5C7C66] flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-editorial font-semibold text-base">GLP-1 Companion</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-[#F8F6F1] text-[#2B3E32]"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40 no-print" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 max-w-[85vw] h-full bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#EAE4D8]">
              <span className="font-editorial font-semibold text-lg">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-[#F8F6F1]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium ${
                      activeTab === item.id ? 'bg-[#5C7C66] text-white' : 'text-[#4E5A52] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto pb-24 lg:pb-12">
        {/* Sample Data Banner */}
        {isSampleMode && (
          <div className="mb-6 bg-[#EAE4D8]/70 border border-[#D8D0C0] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm no-print">
            <div className="flex items-center gap-2 text-[#2B3E32]">
              <Info className="w-4 h-4 text-[#5C7C66] shrink-0" />
              <span>Viewing realistic <strong>Sample Data</strong> so you can explore every feature immediately.</span>
            </div>
            <button
              onClick={resetToFreshStart}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F6F1] text-[#2B3E32] font-semibold border border-[#D8D0C0] text-xs cursor-pointer"
            >
              Clear Logs & Start Fresh
            </button>
          </div>
        )}

        {/* ==================== 1. DAILY DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66] mb-1">Daily Nutrition Dashboard</p>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold">Welcome back, {profile.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => updateWater(12)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#D8D0C0] hover:bg-[#EAE4D8]/40 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Droplets className="w-4 h-4 text-[#5C7C66]" /> +12 oz Water
                </button>
                <button
                  onClick={() => setActiveTab('protein')}
                  className="px-4 py-2.5 rounded-xl bg-[#5C7C66] hover:bg-[#4A6854] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Log Protein
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-[#EAE4D8] shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B7268] mb-2">
                  <span>Daily Protein</span>
                  <Beef className="w-4 h-4 text-[#5C7C66]" />
                </div>
                <div className="font-editorial text-3xl font-bold text-[#2B3E32]">{totals.p}g <span className="text-base font-sans font-normal text-[#6B7268]">/ {targetProtein}g</span></div>
                <div className="w-full h-2.5 bg-[#EAE4D8] rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-[#5C7C66] rounded-full transition-all" style={{ width: `${proteinPct}%` }} />
                </div>
                <div className="text-xs text-[#6B7268] mt-2">{Math.max(0, targetProtein - totals.p)}g remaining today</div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-[#EAE4D8] shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B7268] mb-2">
                  <span>Estimated Calories</span>
                  <Flame className="w-4 h-4 text-[#5C7C66]" />
                </div>
                <div className="font-editorial text-3xl font-bold text-[#2B3E32]">{totals.cal} <span className="text-base font-sans font-normal text-[#6B7268]">/ {targetCalories}</span></div>
                <div className="w-full h-2.5 bg-[#EAE4D8] rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-[#7A9A84] rounded-full transition-all" style={{ width: `${calPct}%` }} />
                </div>
                <div className="text-xs text-[#6B7268] mt-2">Educational estimate</div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-[#EAE4D8] shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B7268] mb-2">
                  <span>Hydration</span>
                  <Droplets className="w-4 h-4 text-[#5C7C66]" />
                </div>
                <div className="font-editorial text-3xl font-bold text-[#2B3E32]">{waterOz} oz <span className="text-base font-sans font-normal text-[#6B7268]">/ {profile.hydrationGoalOz}</span></div>
                <div className="w-full h-2.5 bg-[#EAE4D8] rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-[#5B8E9B] rounded-full transition-all" style={{ width: `${waterPct}%` }} />
                </div>
                <div className="text-xs text-[#6B7268] mt-2">{waterPct}% of personal goal</div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-[#EAE4D8] shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B7268] mb-2">
                  <span>Daily Checklist</span>
                  <CheckCircle2 className="w-4 h-4 text-[#5C7C66]" />
                </div>
                <div className="font-editorial text-3xl font-bold text-[#2B3E32]">{checklistDone} / 5</div>
                <div className="text-xs text-[#6B7268] mt-2">30-Day Challenge: {habitCompleted.length}/30 days complete</div>
                <button onClick={() => setActiveTab('challenge')} className="mt-3 text-xs font-semibold text-[#5C7C66] hover:underline cursor-pointer">
                  Open Challenge →
                </button>
              </div>
            </div>

            {/* Checklist + Progress Chart */}
            <div className="grid lg:grid-cols-5 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#EAE4D8] shadow-sm">
                <h2 className="font-editorial text-xl font-semibold mb-4">Daily Nutrition Checklist</h2>
                <div className="space-y-3">
                  {[
                    { key: 'proteinFirst', label: 'Ate protein first at main meal' },
                    { key: 'hydration', label: 'Sipped water steadily between meals' },
                    { key: 'balancedMeal', label: 'Included produce or fiber today' },
                    { key: 'gentleWalk', label: '10+ minutes of gentle movement' },
                    { key: 'mindfulPace', label: 'Paused to check fullness cues' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F6F1] hover:bg-[#EAE4D8]/60 cursor-pointer transition">
                      <input
                        type="checkbox"
                        checked={!!dailyChecklist[item.key]}
                        onChange={() => {
                          const next = { ...dailyChecklist, [item.key]: !dailyChecklist[item.key] };
                          setDailyChecklist(next);
                          persistState({ dailyChecklist: next });
                        }}
                        className="w-5 h-5 accent-[#5C7C66] rounded"
                      />
                      <span className={`text-sm font-medium ${dailyChecklist[item.key] ? 'line-through text-[#6B7268]' : 'text-[#2B3E32]'}`}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 bg-white rounded-2xl p-6 border border-[#EAE4D8] shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold">Weight & Wellness Trend</h2>
                    <p className="text-xs text-[#6B7268]">Personal history (no specific weight-loss outcomes promised)</p>
                  </div>
                  <button onClick={() => setActiveTab('progress')} className="text-xs font-semibold text-[#5C7C66] hover:underline cursor-pointer">
                    Manage Log →
                  </button>
                </div>
                <ProgressLineChart data={weightLog} />
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. SMART CALORIE CALCULATOR ==================== */}
        {activeTab === 'calories' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Mifflin-St Jeor Estimator</p>
              <h1 className="font-editorial text-3xl font-semibold">Smart Calorie Calculator</h1>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8] shadow-sm space-y-4">
                <h2 className="font-editorial text-xl font-semibold">Your Inputs (Live Calculation)</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Age (years)</label>
                    <input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Sex (for formula)</label>
                    <select value={profile.sex} onChange={(e) => setProfile({ ...profile, sex: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]">
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Height (cm)</label>
                    <input type="number" value={profile.heightCm} onChange={(e) => setProfile({ ...profile, heightCm: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Current Weight (lbs)</label>
                    <input type="number" value={profile.weightLbs} onChange={(e) => setProfile({ ...profile, weightLbs: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B7268] mb-1">Activity Level</label>
                  <select value={profile.activityLevel} onChange={(e) => setProfile({ ...profile, activityLevel: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]">
                    {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#EAE4D8]">
                  <label className="block text-xs font-semibold text-[#2B3E32] mb-1">Clinician-Recommended Calorie Target (Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1600"
                    value={profile.clinicianCal}
                    onChange={(e) => setProfile({ ...profile, clinicianCal: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#5C7C66] bg-white"
                  />
                  <button
                    onClick={() => {
                      persistState({ profile });
                      notify('Calorie calculator profile saved!');
                    }}
                    className="mt-3 px-5 py-2.5 rounded-xl bg-[#5C7C66] text-white text-sm font-semibold hover:bg-[#4A6854] cursor-pointer"
                  >
                    Save to Profile
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#5C7C66]">Estimated BMR</div>
                    <div className="font-editorial text-4xl font-bold mt-2">{bmr}</div>
                    <div className="text-xs text-[#6B7268] mt-1">kcal / day at rest</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#5C7C66]">Estimated TDEE</div>
                    <div className="font-editorial text-4xl font-bold mt-2">{tdee}</div>
                    <div className="text-xs text-[#6B7268] mt-1">kcal / day total expenditure</div>
                  </div>
                </div>

                <div className="bg-[#EAE4D8]/60 rounded-2xl p-6 border border-[#D8D0C0] space-y-3 text-sm leading-relaxed">
                  <h3 className="font-editorial text-lg font-semibold">BMR vs. TDEE Explained</h3>
                  <p><strong>Basal Metabolic Rate (BMR)</strong> is the estimated energy your body uses just to keep essential organs functioning while resting.</p>
                  <p><strong>Total Daily Energy Expenditure (TDEE)</strong> multiplies your BMR by your activity level to estimate how many calories you burn on an average day.</p>
                  <div className="p-3 rounded-xl bg-white text-xs text-[#4E5A52] flex gap-2">
                    <AlertCircle className="w-4 h-4 text-[#5C7C66] shrink-0 mt-0.5" />
                    <span><strong>Safety First:</strong> This tool never automatically prescribes aggressive calorie deficits or very low-calorie diets. Always review personal targets with your healthcare provider.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. SMART PROTEIN TRACKER ==================== */}
        {activeTab === 'protein' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Daily Protein Management</p>
              <h1 className="font-editorial text-3xl font-semibold">Smart Protein Calculator & Tracker</h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Target & Progress */}
              <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-4">
                <h2 className="font-editorial text-xl font-semibold">Daily Target</h2>
                <div className="p-4 rounded-2xl bg-[#F8F6F1] text-center">
                  <div className="text-xs text-[#6B7268] font-semibold uppercase">Consumed / Target</div>
                  <div className="font-editorial text-4xl font-bold text-[#2B3E32] my-1">{totals.p}g / {targetProtein}g</div>
                  <div className="w-full h-3 bg-[#EAE4D8] rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-[#5C7C66] rounded-full transition-all" style={{ width: `${proteinPct}%` }} />
                  </div>
                  <div className="text-xs text-[#5C7C66] font-semibold mt-2">{Math.max(0, targetProtein - totals.p)}g remaining</div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B7268] mb-1">Educational Range: {profile.proteinFactor} g / lb</label>
                  <input
                    type="range" min="0.55" max="0.80" step="0.05"
                    value={profile.proteinFactor}
                    onChange={(e) => setProfile({ ...profile, proteinFactor: e.target.value })}
                    className="w-full accent-[#5C7C66]"
                  />
                  <div className="flex justify-between text-[11px] text-[#6B7268]">
                    <span>0.55 g/lb</span><span>0.65 g/lb</span><span>0.80 g/lb</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B7268] mb-1">Clinician Protein Goal (g, optional)</label>
                  <input
                    type="number"
                    placeholder={`Estimated: ${estimatedProtein}g`}
                    value={profile.clinicianProtein}
                    onChange={(e) => setProfile({ ...profile, clinicianProtein: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]"
                  />
                </div>
              </div>

              {/* Log Form & Quick Add */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-5">
                <h2 className="font-editorial text-xl font-semibold">Add Food Entry</h2>
                <div className="grid sm:grid-cols-5 gap-3">
                  <input
                    placeholder="Food name"
                    value={newProteinEntry.name}
                    onChange={(e) => setNewProteinEntry({ ...newProteinEntry, name: e.target.value })}
                    className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm"
                  />
                  <input
                    type="number" placeholder="Protein (g)"
                    value={newProteinEntry.p}
                    onChange={(e) => setNewProteinEntry({ ...newProteinEntry, p: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm"
                  />
                  <input
                    type="number" placeholder="Calories"
                    value={newProteinEntry.cal}
                    onChange={(e) => setNewProteinEntry({ ...newProteinEntry, cal: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newProteinEntry.name || !newProteinEntry.p) return;
                      addProteinLogItem(newProteinEntry);
                      setNewProteinEntry({ name: '', p: '', cal: '', c: '', f: '' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm hover:bg-[#4A6854] cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#6B7268] mb-2">1-Click High-Protein Suggestions:</div>
                  <div className="flex flex-wrap gap-2">
                    {FOOD_DATABASE.slice(0, 6).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => addProteinLogItem(f)}
                        className="px-3 py-1.5 rounded-full bg-[#F8F6F1] hover:bg-[#EAE4D8] border border-[#D8D0C0] text-xs font-medium cursor-pointer"
                      >
                        + {f.name.split(' (')[0]} ({f.p}g)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAE4D8]">
                  <h3 className="font-semibold text-sm mb-3">Today’s Logged Foods</h3>
                  {proteinLog.length === 0 ? (
                    <p className="text-sm text-[#6B7268]">No entries logged today yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {proteinLog.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F8F6F1]">
                          <div>
                            <div className="font-medium text-sm">{item.name}</div>
                            <div className="text-xs text-[#6B7268]">{item.time} • {item.cal} cal (est.)</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-1 rounded-full bg-[#5C7C66]/15 text-[#2B3E32] font-bold text-xs">{item.p}g protein</span>
                            <button onClick={() => removeProteinLogItem(item.id)} className="text-[#8B5A5A] hover:text-red-700 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. INTERACTIVE 7-DAY MEAL PLANNER ==================== */}
        {activeTab === 'planner' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Personalized Planning</p>
                <h1 className="font-editorial text-3xl font-semibold">Interactive 7-Day Meal Planner</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Standard', 'Vegetarian', 'Dairy-Free'].map((diet) => (
                  <button
                    key={diet}
                    onClick={() => generateWeeklyPlan(diet)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#D8D0C0] hover:bg-[#EAE4D8]/60 text-xs font-semibold cursor-pointer"
                  >
                    Generate {diet} Week
                  </button>
                ))}
                <button
                  onClick={syncGroceryFromPlan}
                  className="px-4 py-2 rounded-xl bg-[#5C7C66] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" /> Sync to Grocery List
                </button>
              </div>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    selectedDay === day ? 'bg-[#2B3E32] text-white' : 'bg-white border border-[#EAE4D8] text-[#4E5A52]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            {/* Meal Cards for Selected Day */}
            <div className="grid md:grid-cols-2 gap-5">
              {SLOTS.map((slot) => {
                const entry = mealPlan[selectedDay]?.[slot];
                const recipe = RECIPES.find((r) => r.id === entry?.recipeId) || RECIPES[0];
                const mult = entry?.portion || 1;
                return (
                  <div key={slot} className="bg-white rounded-2xl overflow-hidden border border-[#EAE4D8] shadow-sm flex flex-col">
                    <div className="relative h-44">
                      <img src={recipe.img} alt={recipe.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#2B3E32] text-xs font-bold shadow-sm">
                        {slot}
                      </span>
                      <button
                        onClick={() => toggleFavorite(recipe.id)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-white/95 shadow-sm cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(recipe.id) ? 'fill-red-500 text-red-500' : 'text-[#6B7268]'}`} />
                      </button>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-editorial text-xl font-semibold mb-1">{recipe.title}</h3>
                        <div className="text-xs text-[#6B7268] flex items-center gap-3 mb-3">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {recipe.time}</span>
                          <span>{recipe.tags.join(' • ')}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 bg-[#F8F6F1] p-2.5 rounded-xl text-center text-xs mb-4">
                          <div><div className="font-bold">{Math.round(recipe.cal * mult)}</div><div className="text-[#6B7268]">Cal</div></div>
                          <div><div className="font-bold text-[#5C7C66]">{Math.round(recipe.p * mult)}g</div><div className="text-[#6B7268]">Protein</div></div>
                          <div><div className="font-bold">{Math.round(recipe.c * mult)}g</div><div className="text-[#6B7268]">Carbs</div></div>
                          <div><div className="font-bold">{Math.round(recipe.f * mult)}g</div><div className="text-[#6B7268]">Fat</div></div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EAE4D8]">
                        <select
                          value={mult}
                          onChange={(e) => updatePortion(selectedDay, slot, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#D8D0C0] text-xs bg-[#F8F6F1]"
                        >
                          <option value={0.5}>0.5x Portion</option>
                          <option value={1}>1x Portion</option>
                          <option value={1.5}>1.5x Portion</option>
                          <option value={2}>2x Portion</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={() => replaceMealSlot(selectedDay, slot)}
                            className="px-3 py-1.5 rounded-lg bg-[#EAE4D8] hover:bg-[#D8D0C0] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Replace
                          </button>
                          <button
                            onClick={() => setActiveRecipeModal(recipe)}
                            className="px-3 py-1.5 rounded-lg bg-[#5C7C66] text-white text-xs font-semibold cursor-pointer"
                          >
                            View Recipe
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 5. FOOD NUTRITION CALCULATOR ==================== */}
        {activeTab === 'foods' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">American Grocery Database (36 Foods)</p>
              <h1 className="font-editorial text-3xl font-semibold">Food Nutrition Calculator</h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-[#EAE4D8]">
                <div className="relative mb-4">
                  <Search className="w-4 h-4 text-[#6B7268] absolute left-3.5 top-3.5" />
                  <input
                    placeholder="Search Greek yogurt, salmon, eggs, Fairlife..."
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm"
                  />
                </div>
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {filteredFoods.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => { setSelectedFood(f); setFoodMultiplier(1); }}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                        selectedFood?.id === f.id ? 'bg-[#5C7C66]/10 border-[#5C7C66]' : 'bg-[#F8F6F1] border-transparent hover:border-[#D8D0C0]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{f.name}</div>
                        <div className="text-xs text-[#6B7268]">{f.serving} • {f.cat}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm text-[#5C7C66]">{f.p}g P</div>
                        <div className="text-xs text-[#6B7268]">{f.cal} cal</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8] h-fit space-y-4">
                <h2 className="font-editorial text-xl font-semibold">Live Serving Estimator</h2>
                {selectedFood && (
                  <>
                    <div>
                      <div className="font-semibold text-base">{selectedFood.name}</div>
                      <div className="text-xs text-[#6B7268]">Base serving: {selectedFood.serving}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B7268] mb-1">Number of Servings</label>
                      <input
                        type="number" min="0.25" max="10" step="0.25"
                        value={foodMultiplier}
                        onChange={(e) => setFoodMultiplier(Math.max(0.25, Number(e.target.value) || 1))}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-[#F8F6F1]">
                        <div className="text-xl font-bold">{Math.round(selectedFood.cal * foodMultiplier)}</div>
                        <div className="text-xs text-[#6B7268]">Calories (est.)</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#5C7C66]/10">
                        <div className="text-xl font-bold text-[#5C7C66]">{Math.round(selectedFood.p * foodMultiplier)}g</div>
                        <div className="text-xs text-[#6B7268]">Protein (est.)</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F6F1]">
                        <div className="text-xl font-bold">{Math.round(selectedFood.c * foodMultiplier)}g</div>
                        <div className="text-xs text-[#6B7268]">Carbs (est.)</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F6F1]">
                        <div className="text-xl font-bold">{Math.round(selectedFood.f * foodMultiplier)}g</div>
                        <div className="text-xs text-[#6B7268]">Fat (est.)</div>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        addProteinLogItem({
                          name: `${selectedFood.name} (${foodMultiplier}x)`,
                          cal: selectedFood.cal * foodMultiplier,
                          p: selectedFood.p * foodMultiplier,
                          c: selectedFood.c * foodMultiplier,
                          f: selectedFood.f * foodMultiplier,
                        })
                      }
                      className="w-full py-3 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm hover:bg-[#4A6854] cursor-pointer"
                    >
                      Add to Daily Food Diary
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 6. HYDRATION TRACKER ==================== */}
        {activeTab === 'hydration' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Steady Hydration</p>
              <h1 className="font-editorial text-3xl font-semibold">Hydration Tracker</h1>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-[#EAE4D8] max-w-2xl space-y-6">
              <div className="text-center">
                <div className="font-editorial text-6xl font-bold text-[#2B3E32]">{waterOz} <span className="text-2xl font-sans text-[#6B7268]">oz</span></div>
                <p className="text-sm text-[#6B7268] mt-1">of your {profile.hydrationGoalOz} oz daily goal ({waterPct}%)</p>
                <div className="w-full h-4 bg-[#EAE4D8] rounded-full mt-4 overflow-hidden">
                  <div className="h-full bg-[#5B8E9B] rounded-full transition-all" style={{ width: `${waterPct}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[8, 12, 16, 24].map((oz) => (
                  <button
                    key={oz}
                    onClick={() => updateWater(oz)}
                    className="py-3 rounded-xl bg-[#F8F6F1] hover:bg-[#EAE4D8] border border-[#D8D0C0] font-semibold text-sm cursor-pointer"
                  >
                    + {oz} oz
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="number" placeholder="Custom oz"
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm"
                />
                <button
                  onClick={() => {
                    if (!customWater) return;
                    updateWater(Number(customWater));
                    setCustomWater('');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
                >
                  Add
                </button>
                <button
                  onClick={() => { setWaterOz(0); persistState({ waterOz: 0 }); }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#D8D0C0] text-xs font-semibold text-[#6B7268] cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="pt-4 border-t border-[#EAE4D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold">Customize Daily Hydration Goal (oz)</div>
                  <div className="text-[11px] text-[#6B7268]">Hydration needs vary individually; consult your clinician if unsure.</div>
                </div>
                <input
                  type="number"
                  value={profile.hydrationGoalOz}
                  onChange={(e) => {
                    const next = { ...profile, hydrationGoalOz: Number(e.target.value) || 64 };
                    setProfile(next);
                    persistState({ profile: next });
                  }}
                  className="w-24 px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. WEIGHT & PROGRESS TRACKER ==================== */}
        {activeTab === 'progress' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Personal Trends</p>
              <h1 className="font-editorial text-3xl font-semibold">Weight & Progress Tracker</h1>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8]">
              <ProgressLineChart data={weightLog} />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-3 h-fit">
                <h2 className="font-editorial text-xl font-semibold">Log New Entry</h2>
                <input type="date" value={newWeight.date} onChange={(e) => setNewWeight({ ...newWeight, date: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <input type="number" step="0.1" placeholder="Weight (lbs)" value={newWeight.weight} onChange={(e) => setNewWeight({ ...newWeight, weight: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <input type="number" step="0.1" placeholder="Waist (in, optional)" value={newWeight.waist} onChange={(e) => setNewWeight({ ...newWeight, waist: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <input placeholder="Personal reflection note" value={newWeight.note} onChange={(e) => setNewWeight({ ...newWeight, note: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <button
                  onClick={() => {
                    if (!newWeight.weight) return;
                    const entry = { id: 'w-' + Date.now(), ...newWeight, weight: Number(newWeight.weight) };
                    const next = [...weightLog, entry].sort((a, b) => new Date(b.date) - new Date(a.date));
                    setWeightLog(next);
                    setIsSampleMode(false);
                    persistState({ weightLog: next, isSampleMode: false });
                    setNewWeight({ date: new Date().toISOString().slice(0, 10), weight: '', waist: '', note: '' });
                    notify('Progress entry saved!');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
                >
                  Save Entry
                </button>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-3">
                <h2 className="font-editorial text-xl font-semibold">History</h2>
                <div className="space-y-2">
                  {weightLog.map((w) => (
                    <div key={w.id} className="p-3.5 rounded-xl bg-[#F8F6F1] flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm">{w.weight} lbs {w.waist ? `• Waist: ${w.waist}"` : ''}</div>
                        <div className="text-xs text-[#6B7268]">{w.date} {w.note ? `— ${w.note}` : ''}</div>
                      </div>
                      <button
                        onClick={() => {
                          const next = weightLog.filter((item) => item.id !== w.id);
                          setWeightLog(next);
                          persistState({ weightLog: next });
                        }}
                        className="text-[#8B5A5A] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 8. HIGH-PROTEIN RECIPE LIBRARY (30) ==================== */}
        {activeTab === 'recipes' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">30 Original Recipes</p>
              <h1 className="font-editorial text-3xl font-semibold">High-Protein Recipe Library</h1>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6B7268] absolute left-3.5 top-3" />
                <input
                  placeholder="Search recipes or ingredients..."
                  value={recipeSearch}
                  onChange={(e) => setRecipeSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8D0C0] bg-white text-sm"
                />
              </div>
              <select value={recipeCat} onChange={(e) => setRecipeCat(e.target.value)} className="px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-white text-sm">
                <option value="All">All Categories</option>
                <option value="High-Protein Breakfast">High-Protein Breakfast</option>
                <option value="Easy Lunches">Easy Lunches</option>
                <option value="Healthy Dinners">Healthy Dinners</option>
                <option value="Protein Snacks">Protein Snacks</option>
                <option value="Smoothies">Smoothies</option>
                <option value="Quick Meals">Quick Meals</option>
                <option value="Budget-Friendly Meals">Budget-Friendly Meals</option>
              </select>
              <select value={recipeDiet} onChange={(e) => setRecipeDiet(e.target.value)} className="px-3 py-2.5 rounded-xl border border-[#D8D0C0] bg-white text-sm">
                <option value="All">All Tags</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Dairy-Free">Dairy-Free</option>
                <option value="Quick">Quick</option>
                <option value="Favorites">My Favorites</option>
              </select>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRecipes.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl overflow-hidden border border-[#EAE4D8] shadow-sm flex flex-col">
                  <div className="relative h-44">
                    <img src={r.img} alt={r.title} className="w-full h-full object-cover" />
                    <button
                      onClick={() => toggleFavorite(r.id)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/95 shadow-sm cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${favorites.includes(r.id) ? 'fill-red-500 text-red-500' : 'text-[#6B7268]'}`} />
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5C7C66] mb-1">{r.cat}</div>
                      <h3 className="font-editorial text-lg font-semibold leading-snug mb-2">{r.title}</h3>
                      <div className="text-xs text-[#6B7268] mb-3">{r.cal} cal • <strong>{r.p}g protein</strong> • {r.time}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveRecipeModal(r)}
                        className="flex-1 py-2 rounded-xl bg-[#F8F6F1] hover:bg-[#EAE4D8] text-xs font-semibold cursor-pointer"
                      >
                        View Recipe
                      </button>
                      <button
                        onClick={() => addProteinLogItem({ name: r.title, cal: r.cal, p: r.p, c: r.c, f: r.f })}
                        className="px-3 py-2 rounded-xl bg-[#5C7C66] text-white text-xs font-semibold cursor-pointer"
                      >
                        + Log
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 9. SMART GROCERY LIST ==================== */}
        {activeTab === 'grocery' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Organized by Category</p>
                <h1 className="font-editorial text-3xl font-semibold">Smart Grocery List</h1>
              </div>
              <div className="flex gap-2 no-print">
                <button onClick={syncGroceryFromPlan} className="px-4 py-2 rounded-xl bg-white border border-[#D8D0C0] text-xs font-semibold cursor-pointer">
                  Refresh from Meal Plan
                </button>
                <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#5C7C66] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                  <Printer className="w-4 h-4" /> Print / PDF
                </button>
              </div>
            </div>

            <div className="flex gap-2 no-print">
              <input
                placeholder="Add custom grocery item..."
                value={customGrocery}
                onChange={(e) => setCustomGrocery(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#D8D0C0] bg-white text-sm"
              />
              <button
                onClick={() => {
                  if (!customGrocery.trim()) return;
                  const next = [{ id: 'g-' + Date.now(), name: customGrocery.trim(), category: categorizeIngredient(customGrocery), checked: false }, ...groceryItems];
                  setGroceryItems(next);
                  persistState({ groceryItems: next });
                  setCustomGrocery('');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {['Proteins & Dairy', 'Produce', 'Pantry & Grains', 'Frozen & Other'].map((cat) => {
                const items = groceryItems.filter((i) => i.category === cat);
                return (
                  <div key={cat} className="bg-white rounded-2xl p-5 border border-[#EAE4D8]">
                    <h2 className="font-editorial text-lg font-semibold mb-3 pb-2 border-b border-[#EAE4D8]">{cat} ({items.length})</h2>
                    {items.length === 0 ? (
                      <p className="text-xs text-[#6B7268]">No items in this category.</p>
                    ) : (
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-2 text-sm">
                            <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={item.checked}
                                onChange={() => {
                                  const next = groceryItems.map((g) => (g.id === item.id ? { ...g, checked: !g.checked } : g));
                                  setGroceryItems(next);
                                  persistState({ groceryItems: next });
                                }}
                                className="w-4 h-4 accent-[#5C7C66]"
                              />
                              <span className={item.checked ? 'line-through text-[#6B7268]' : ''}>{item.name}</span>
                            </label>
                            <button
                              onClick={() => {
                                const next = groceryItems.filter((g) => g.id !== item.id);
                                setGroceryItems(next);
                                persistState({ groceryItems: next });
                              }}
                              className="text-[#8B5A5A] no-print cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 10. WELLNESS GUIDE & SYMPTOM JOURNAL ==================== */}
        {activeTab === 'wellness' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Education & Reflection</p>
              <h1 className="font-editorial text-3xl font-semibold">GLP-1 Daily Wellness Guide & Journal</h1>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WELLNESS_TOPICS.map((t) => (
                <div key={t.title} className="bg-white rounded-2xl p-5 border border-[#EAE4D8]">
                  <h3 className="font-editorial text-base font-semibold mb-2">{t.title}</h3>
                  <p className="text-xs text-[#4E5A52] leading-relaxed">{t.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold">Symptom & Food-Tolerance Journal</h2>
                <p className="text-xs text-[#6B7268]">For personal reflection to discuss with your clinician — not for diagnosis or treatment.</p>
              </div>
              <div className="grid sm:grid-cols-5 gap-3">
                <input type="date" value={newJournal.date} onChange={(e) => setNewJournal({ ...newJournal, date: e.target.value })} className="px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <input placeholder="Meal or food eaten" value={newJournal.meal} onChange={(e) => setNewJournal({ ...newJournal, meal: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm" />
                <select value={newJournal.tolerance} onChange={(e) => setNewJournal({ ...newJournal, tolerance: e.target.value })} className="px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1] text-sm">
                  <option>Great</option><option>Good</option><option>Mild Discomfort</option><option>Sensitive</option>
                </select>
                <button
                  onClick={() => {
                    if (!newJournal.meal) return;
                    const next = [{ id: 'j-' + Date.now(), ...newJournal }, ...journalEntries];
                    setJournalEntries(next);
                    persistState({ journalEntries: next });
                    setNewJournal({ date: new Date().toISOString().slice(0, 10), meal: '', tolerance: 'Good', energy: 'Steady', note: '' });
                    notify('Journal entry saved.');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
              <div className="space-y-2 pt-2">
                {journalEntries.map((j) => (
                  <div key={j.id} className="p-3.5 rounded-xl bg-[#F8F6F1] flex items-center justify-between text-sm">
                    <div>
                      <span className="font-semibold">{j.meal}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-white text-xs font-medium">{j.tolerance}</span>
                      <div className="text-xs text-[#6B7268]">{j.date} {j.note ? `• ${j.note}` : ''}</div>
                    </div>
                    <button onClick={() => setJournalEntries(journalEntries.filter((x) => x.id !== j.id))} className="text-[#8B5A5A] cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 11. 30-DAY HABIT CHALLENGE ==================== */}
        {activeTab === 'challenge' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Consistency Tracker</p>
                <h1 className="font-editorial text-3xl font-semibold">Interactive 30-Day Habit Challenge</h1>
              </div>
              <div className="bg-white px-4 py-2.5 rounded-xl border border-[#EAE4D8] text-sm font-semibold">
                Completed: <span className="text-[#5C7C66]">{habitCompleted.length} / 30</span> ({Math.round((habitCompleted.length / 30) * 100)}%)
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {HABIT_CHALLENGE_30.map((d) => {
                const done = habitCompleted.includes(d.day);
                return (
                  <div
                    key={d.day}
                    onClick={() => toggleHabitDay(d.day)}
                    className={`rounded-2xl p-4 border transition cursor-pointer ${
                      done ? 'bg-[#5C7C66]/10 border-[#5C7C66]' : 'bg-white border-[#EAE4D8] hover:border-[#5C7C66]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-editorial font-bold text-lg">Day {d.day}</span>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center ${done ? 'bg-[#5C7C66] text-white' : 'bg-[#EAE4D8]'}`}>
                        {done && <Check className="w-4 h-4" />}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#4E5A52]">
                      <li><strong>Nutrition:</strong> {d.nutrition}</li>
                      <li><strong>Hydration:</strong> {d.hydration}</li>
                      <li><strong>Movement:</strong> {d.movement}</li>
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 12. DIGITAL GUIDE / EBOOK (10 CHAPTERS) ==================== */}
        {activeTab === 'ebook' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">10-Chapter Interactive Companion</p>
                <h1 className="font-editorial text-3xl font-semibold">Digital Guide & Printable PDF</h1>
              </div>
              <button onClick={() => window.print()} className="px-4 py-2.5 rounded-xl bg-[#5C7C66] text-white text-sm font-semibold flex items-center gap-2 no-print cursor-pointer">
                <Printer className="w-4 h-4" /> Print / Download PDF Companion
              </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-4 border border-[#EAE4D8] space-y-1.5 h-fit no-print">
                {EBOOK_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.num}
                    onClick={() => setSelectedChapter(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      selectedChapter === idx ? 'bg-[#5C7C66] text-white' : 'hover:bg-[#F8F6F1] text-[#2B3E32]'
                    }`}
                  >
                    <span className="font-bold mr-2">{ch.num}.</span>{ch.title}
                  </button>
                ))}
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-[#EAE4D8] space-y-6">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] font-bold text-[#5C7C66] mb-2">Chapter {EBOOK_CHAPTERS[selectedChapter].num}</div>
                  <h2 className="font-editorial text-3xl font-semibold mb-3">{EBOOK_CHAPTERS[selectedChapter].title}</h2>
                  <p className="text-[#4E5A52] leading-relaxed">{EBOOK_CHAPTERS[selectedChapter].summary}</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8F6F1] space-y-3">
                  <div className="font-semibold text-sm">Interactive Action Checklist</div>
                  {EBOOK_CHAPTERS[selectedChapter].points.map((pt, i) => {
                    const key = `${selectedChapter}-${i}`;
                    return (
                      <label key={key} className="flex items-start gap-3 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!chapterChecks[key]}
                          onChange={() => setChapterChecks({ ...chapterChecks, [key]: !chapterChecks[key] })}
                          className="w-4 h-4 accent-[#5C7C66] mt-0.5"
                        />
                        <span className={chapterChecks[key] ? 'line-through text-[#6B7268]' : ''}>{pt}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="flex justify-between pt-4 border-t border-[#EAE4D8] no-print">
                  <button
                    disabled={selectedChapter === 0}
                    onClick={() => setSelectedChapter((s) => Math.max(0, s - 1))}
                    className="px-4 py-2 rounded-xl border border-[#D8D0C0] text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    disabled={selectedChapter === EBOOK_CHAPTERS.length - 1}
                    onClick={() => setSelectedChapter((s) => Math.min(EBOOK_CHAPTERS.length - 1, s + 1))}
                    className="px-4 py-2 rounded-xl bg-[#5C7C66] text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Next Chapter →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 13. PROFILE & SHOPIFY ACCESS ==================== */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5C7C66]">Customer Profile & Access</p>
              <h1 className="font-editorial text-3xl font-semibold">Profile, Preferences & Membership</h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#EAE4D8] space-y-4">
                <h2 className="font-editorial text-xl font-semibold">Personalization Settings</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Display Name</label>
                    <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Dietary Preference</label>
                    <select value={profile.diet} onChange={(e) => setProfile({ ...profile, diet: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]">
                      <option>Standard</option><option>Vegetarian</option><option>Dairy-Free</option><option>Gluten-Free</option><option>High-Protein</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Food Allergies</label>
                    <input value={profile.allergies} onChange={(e) => setProfile({ ...profile, allergies: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7268] mb-1">Foods Disliked</label>
                    <input value={profile.dislikes} onChange={(e) => setProfile({ ...profile, dislikes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#D8D0C0] bg-[#F8F6F1]" />
                  </div>
                </div>
                <button
                  onClick={() => {
                    persistState({ profile });
                    notify('Your profile preferences have been saved!');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
                >
                  Save Profile
                </button>
              </div>

              <div className="bg-[#2B3E32] text-white rounded-2xl p-6 space-y-4 h-fit">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#A3C1AD]" /> Active Access
                </div>
                <h3 className="font-editorial text-2xl font-semibold">GLP-1 Smart Nutrition Companion</h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  Prepared for customer delivery & Shopify digital product fulfillment via <strong>glp-1successbluprint.com</strong>.
                </p>
                <div className="pt-3 border-t border-white/15 text-xs space-y-1 text-white/80">
                  <div><strong>User ID:</strong> {user ? user.uid : 'Interactive Preview Mode'}</div>
                  <div><strong>Edition:</strong> Complete Toolkit + 10-Chapter Guide</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Global Medical Safety Disclaimer Footer */}
        <footer className="mt-12 pt-6 border-t border-[#EAE4D8] text-xs text-[#6B7268] leading-relaxed no-print">
          <strong>Medical & Educational Disclaimer:</strong> This application is provided by <strong>GLP-1 SUCCESS BLUEPRINT</strong> solely for educational and wellness support. All nutritional values, calorie calculations, and protein ranges are estimates. It does not diagnose medical conditions, recommend medication doses, prescribe aggressive weight-loss diets, or guarantee specific weight-loss outcomes. Always consult your healthcare professional before making significant dietary changes while using GLP-1 medication.
        </footer>
      </main>

      {/* Recipe Detail Modal */}
      {activeRecipeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setActiveRecipeModal(null)}>
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-52">
              <img src={activeRecipeModal.img} alt={activeRecipeModal.title} className="w-full h-full object-cover" />
              <button onClick={() => setActiveRecipeModal(null)} className="absolute top-3 right-3 p-2 rounded-full bg-white shadow cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <div className="text-xs font-bold uppercase text-[#5C7C66]">{activeRecipeModal.cat}</div>
                <h2 className="font-editorial text-2xl font-semibold">{activeRecipeModal.title}</h2>
                <div className="text-xs text-[#6B7268] mt-1">
                  {activeRecipeModal.cal} cal • {activeRecipeModal.p}g protein • {activeRecipeModal.c}g carbs • {activeRecipeModal.f}g fat • {activeRecipeModal.time}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-2">Ingredients</h3>
                <ul className="list-disc list-inside text-sm text-[#4E5A52] space-y-1">
                  {activeRecipeModal.ingredients.map((i, idx) => <li key={idx}>{i}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-2">Preparation Instructions</h3>
                <ol className="list-decimal list-inside text-sm text-[#4E5A52] space-y-1">
                  {activeRecipeModal.steps.map((s, idx) => <li key={idx}>{s}</li>)}
                </ol>
              </div>
              <button
                onClick={() => {
                  addProteinLogItem({
                    name: activeRecipeModal.title,
                    cal: activeRecipeModal.cal,
                    p: activeRecipeModal.p,
                    c: activeRecipeModal.c,
                    f: activeRecipeModal.f,
                  });
                  setActiveRecipeModal(null);
                }}
                className="w-full py-3 rounded-xl bg-[#5C7C66] text-white font-semibold text-sm cursor-pointer"
              >
                Log to Daily Protein Tracker
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}