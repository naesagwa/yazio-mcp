## ADDED Requirements

### Requirement: get_nutrition_summary

The server SHALL return totals in kcal and grams.

#### Scenario: two days contain 1500 and 1700 kcal

- **WHEN** two days contain 1500 and 1700 kcal
- **THEN** the total is 3200 kcal across two days.

### Requirement: get_nutrition_averages

The server SHALL include only recorded days.

#### Scenario: a week has two entries on separate days of 1500 and 1700 kcal

- **WHEN** a week has two entries on separate days of 1500 and 1700 kcal
- **THEN** the daily average is 1600 kcal with coverage of 2 out of 7 days.

### Requirement: get_weight_trend

The server SHALL use available daily measurements without filling gaps with zeros.

#### Scenario: a three-day window contains only 80 and 82 kg

- **WHEN** a three-day window contains only 80 and 82 kg
- **THEN** the moving average is 81 kg.

### Requirement: get_goal_adherence

The server SHALL subtract the target from actual intake.

#### Scenario: intake is 1800 kcal against a 2000 kcal target

- **WHEN** intake is 1800 kcal against a 2000 kcal target
- **THEN** the deviation is −200 kcal.

### Requirement: get_nutrient_deficiencies

The server SHALL distinguish missing data from a shortfall.

#### Scenario: a target or observation is missing

- **WHEN** a target or observation is missing
- **THEN** no shortfall is calculated for that nutrient.

### Requirement: get_period_comparison

The server SHALL compare unequal periods using daily averages.

#### Scenario: the averages are 1800 and 2000 kcal

- **WHEN** the averages are 1800 and 2000 kcal
- **THEN** the change is +200 kcal per day.

### Requirement: get_weight_nutrition_correlation

The server SHALL indicate when correlation is undefined.

#### Scenario: all calorie values are identical

- **WHEN** all calorie values are identical
- **THEN** the coefficient is omitted and the reason is included.
