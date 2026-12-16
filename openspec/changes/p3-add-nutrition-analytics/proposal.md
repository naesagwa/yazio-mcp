## Why

Period analysis currently requires the model to retrieve daily entries and perform calculations.

## What Changes

- Sum calories, protein, fat and carbohydrates over any allowed period and report recorded days. Compute daily calorie and macronutrient averages for a week or month. Calculate weight changes in kg and a moving average over a configurable day window. Compare calorie and macronutrient intake with the corresponding daily targets. Report nutrient shortfalls against configured targets in consistent units. Return daily averages, coverage and second-period minus first-period differences for calories and macronutrients. Compute the association between energy intake and weight change over matched dates and report sample size.

## Capabilities

### New Capabilities

- `nutrition-analytics` — Nutrition and weight analytics.

### Modified Capabilities

None.

## Impact

Adds seven read tools, input and output schemas, local TypeScript functions and synthetic fixtures.
