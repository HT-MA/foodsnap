export const MealType = {
  BREAKFAST: 'breakfast',
  LUNCH: 'lunch',
  DINNER: 'dinner',
  SNACK: 'snack',
  NIGHT_SNACK: 'nightSnack',
}

export const MealTypeLabels = {
  [MealType.BREAKFAST]: '🌅 早餐',
  [MealType.LUNCH]: '☀️ 午餐',
  [MealType.DINNER]: '🌙 晚餐',
  [MealType.SNACK]: '🍪 零食',
  [MealType.NIGHT_SNACK]: '🌃 夜宵',
}

export const MealTypeTimeRanges = {
  [MealType.BREAKFAST]: { start: 5, end: 10 },
  [MealType.LUNCH]: { start: 10, end: 14 },
  [MealType.DINNER]: { start: 17, end: 22 },
  [MealType.NIGHT_SNACK]: { start: 22, end: 5 },
  [MealType.SNACK]: { start: -1, end: -1 },
}

export const FoodType = {
  MEAT: 'meat',
  VEGETARIAN: 'vegetarian',
  MIXED: 'mixed',
}

export const AnnotationType = {
  MEAT: 'meat',
  VEGETABLE: 'vegetable',
  STAPLE: 'staple',
}

export const GoalType = {
  DAILY_RECORDS: 'dailyRecords',
  WEEKLY_AVG_SCORE: 'weeklyAvgScore',
  WEEKLY_VEGETABLES: 'weeklyVegetables',
  WEEKLY_SNACK_LIMIT: 'weeklySnackLimit',
}

export const GoalTypeLabels = {
  [GoalType.DAILY_RECORDS]: '每日记录次数',
  [GoalType.WEEKLY_AVG_SCORE]: '每周平均评分',
  [GoalType.WEEKLY_VEGETABLES]: '每周蔬菜天数',
  [GoalType.WEEKLY_SNACK_LIMIT]: '每周零食限制',
}

export const GoalTypeUnits = {
  [GoalType.DAILY_RECORDS]: '次',
  [GoalType.WEEKLY_AVG_SCORE]: '分',
  [GoalType.WEEKLY_VEGETABLES]: '天',
  [GoalType.WEEKLY_SNACK_LIMIT]: '次',
}

export const RecordStatus = {
  DRAFT: 'draft',
  COMPLETED: 'completed',
}

export function createRecord(data = {}) {
  return {
    id: generateId(),
    description: '',
    image: null,
    imageAnnotations: [],
    mealType: MealType.SNACK,
    mealTypeOverride: null,
    type: FoodType.MIXED,
    score: 0,
    scoreBreakdown: null,
    suggestions: [],
    comment: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: RecordStatus.COMPLETED,
    ...data,
  }
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export function createGoal(data = {}) {
  return {
    dailyRecords: 3,
    weeklyAvgScore: 75,
    weeklyVegetables: 5,
    weeklySnackLimit: 3,
    ...data,
  }
}

export function createAnnotation(type, position) {
  return {
    id: generateId(),
    type,
    position,
    createdAt: new Date().toISOString(),
  }
}
