import * as z from 'zod';
import * as S from './api/schemas.js';
import type { YazioApi } from './api/index.js';

const id = z.string().min(1);
const name = z.string();
const amount = z.number();
const macros = z.object(S.BasicNutrientsSchema.shape);
const nutrients = z.object(S.ProductNutrientsSchema.shape).partial();
const serving = z.object({ serving: name, amount });
const product = z.object({
  name,
  producer: name.nullable(),
  nutrients: z.object(S.ProductNutrientsSchema.shape),
  base_unit: name,
  servings: z.array(serving),
});
const recipe = z.object({
  id,
  name,
  portion_count: amount,
  nutrients,
  instructions: z.array(name),
  servings: z.array(z.object(S.RecipeSchema.shape.servings.element.shape)),
});
const portion = { recipe_id: id, portion_count: amount };
const food = { product_id: id, amount, serving: name.nullable(), serving_quantity: amount.nullable() };
const quick = { name, nutrients };
const entry = { id, date: S.DateTimeStringSchema.in, daytime: S.DaytimeSchema };
const loggedFood = z.object({ ...entry, ...food, name, nutrients: macros });
const loggedRecipe = z.object({ ...entry, ...portion, name, nutrients: macros.partial() });
const loggedQuick = z.object({ ...entry, ...quick });
const goals = z.object(S.GoalsSchema.shape);
const meal = z.object({ energy_goal: amount, nutrients: macros });
const measurement = z
  .object({ date: S.DateTimeStringSchema.in, value: amount.nullable() })
  .or(z.object({ date: S.DateTimeStringSchema.in, systolic: amount, diastolic: amount }));
const activity = z.object({ energy: amount, distance: amount, duration: amount, steps: amount });
const training = z.array(activity.extend({ id, name, date: name }));
const period = z.object({ start: S.DateTimeStringSchema.in, end: S.DateTimeStringSchema.in });
const created = z.object({ id });
const ok = z.object({ ok: z.literal(true) });
const daily = z.object({
  date: z.iso.date(),
  energy: amount.optional(),
  protein: amount.optional(),
  carb: amount.optional(),
  fat: amount.optional(),
  ...nutrients.shape,
});

const outputs: Record<string, z.ZodObject> = {
  get_user_consumed_items: z.object({
    products: z.array(loggedFood),
    recipe_portions: z.array(loggedRecipe),
    simple_products: z.array(loggedQuick),
  }),
  get_user_consumed_items_latest: z.object({ items: z.array(z.union([loggedFood, loggedRecipe, loggedQuick])) }),
  get_user_dietary_preferences: z.object(S.DietaryPreferencesSchema.shape),
  get_user_exercises: z.object({ training, custom_training: training, activity: activity.optional() }),
  get_user_goals: goals,
  get_user_fastings: z.object({ countdowns: z.array(period).nullable(), history: z.array(period) }),
  get_user_streak: z.object({ streak: z.record(z.iso.date(), z.object(S.StreakSchema.valueType.shape)) }),
  get_user_settings: z.object(S.UserSettingsSchema.shape),
  get_user_suggested_products: z.object({ suggestions: z.array(z.object(food)) }),
  get_user_water_intake: z.object({ water_intake: amount }),
  get_user_weight: z.object({
    weight: z.object({ id, date: S.DateTimeStringSchema.in, value: amount.nullable() }).nullable(),
  }),
  get_user_weight_history: z.object({ entries: z.array(z.object({ date: S.DateTimeStringSchema.in, value: amount })) }),
  get_user_daily_summary: z.object({
    activity_energy: amount,
    consume_activity_energy: z.boolean(),
    steps: amount,
    water_intake: amount,
    goals,
    meals: z.object({ breakfast: meal, lunch: meal, dinner: meal, snack: meal }),
  }),
  search_products: z.object({
    products: z.array(z.object({ ...food, name, producer: name.nullable(), base_unit: name, nutrients: macros })),
  }),
  get_product: product,
  get_recipe: recipe,
  search_recipes: z.object({
    recipes: z.array(recipe.pick({ id: true, name: true, portion_count: true, nutrients: true })),
  }),
  get_user_recipes: z.object({ recipes: z.array(recipe) }),
  get_user_note: z.object(S.FeelingSchema.shape),
  get_user_meals: z.object({
    meals: z.array(
      z.object({
        id,
        name,
        products: z.array(z.object(food)),
        recipe_portions: z.array(z.object(portion)),
        simple_products: z.array(z.object(quick)),
      })
    ),
  }),
  get_user_body_values: z.object(
    Object.fromEntries(
      S.BodyValueTypeSchema.options.map((key) => [
        key,
        z.array(z.intersection(z.object({ id }), measurement)).optional(),
      ])
    )
  ),
  get_user_body_value_history: z.object({ entries: z.array(measurement) }),
  get_user_daily_nutrients: z.object({ days: z.array(daily) }),
  get_user_products: z.object({ products: z.array(product.extend({ id })) }),
  get_user_favorites: z.object({
    products: z.array(z.object({ ...food, name })),
    recipes: z.array(z.object({ id, ...portion, name })),
  }),
  add_user_consumed_meal: z.object({ ids: z.array(id) }),
  add_user_water_intake: z.object({ water_intake: amount }),
  create_product: created,
  create_user_recipe: created,
  create_user_meal: created,
  add_quick_entry: created,
  add_user_consumed_recipe: created,
  add_user_consumed_item: created,
  add_user_weight: created,
  add_user_body_value: created,
  add_user_exercise: created,
  add_user_favorite_product: created,
  add_user_favorite_recipe: created,
  delete_user_recipe: ok,
  delete_user_meal: ok,
  delete_user_weight: ok,
  delete_user_body_value: ok,
  delete_user_exercise: ok,
  delete_user_product: ok,
  update_user_consumed_item: ok,
  update_user_recipe: ok,
  update_user_body_value: ok,
  remove_user_consumed_item: ok,
  remove_user_favorite_product: ok,
  remove_user_favorite_recipe: ok,
  set_user_goals: ok,
  set_user_note: ok,
  set_user_activity: ok,
};

export function outputSchema(operation: string) {
  if (!Object.hasOwn(outputs, operation)) throw Error('NO_SCHEMA');
  return outputs[operation];
}

export function project(operation: string, value: unknown, client: YazioApi) {
  const structuredContent = outputSchema(operation).parse(value);
  client.http.assertSafe(structuredContent);
  return { structuredContent, content: [{ type: 'text' as const, text: JSON.stringify(structuredContent, null, 2) }] };
}
