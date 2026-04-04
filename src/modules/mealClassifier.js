import { MealType, MealTypeLabels, MealTypeTimeRanges } from '../types'

const KEYWORD_MEAL_MAP = {
  breakfast: ['早餐', '早饭', '豆浆', '油条', '包子', '馒头', '粥', '煎饼', '面包', '牛奶', '麦片', '鸡蛋', '三明治'],
  lunch: ['午餐', '中饭', '午饭'],
  dinner: ['晚餐', '晚饭'],
  snack: ['零食', '小吃', '点心', '水果', '坚果', '酸奶'],
  nightSnack: ['夜宵'],
}

export function classifyMealByTime(date = new Date()) {
  const hour = date.getHours()

  if (hour >= 5 && hour < 10) {
    return MealType.BREAKFAST
  }
  if (hour >= 10 && hour < 14) {
    return MealType.LUNCH
  }
  if (hour >= 14 && hour < 17) {
    return MealType.SNACK
  }
  if (hour >= 17 && hour < 22) {
    return MealType.DINNER
  }
  return MealType.NIGHT_SNACK
}

export function classifyMealByKeyword(description) {
  if (!description) return null

  const desc = description.toLowerCase()

  for (const [mealType, keywords] of Object.entries(KEYWORD_MEAL_MAP)) {
    if (keywords.some(kw => desc.includes(kw) || description.includes(kw))) {
      return mealType
    }
  }

  return null
}

export function classifyMeal(description, date = new Date(), manualOverride = null) {
  if (manualOverride && Object.values(MealType).includes(manualOverride)) {
    return {
      mealType: manualOverride,
      isAutoClassified: false,
      source: 'manual',
    }
  }

  const keywordType = classifyMealByKeyword(description)
  if (keywordType) {
    return {
      mealType: keywordType,
      isAutoClassified: true,
      source: 'keyword',
    }
  }

  const timeType = classifyMealByTime(date)
  return {
    mealType: timeType,
    isAutoClassified: true,
    source: 'time',
  }
}

export function getEffectiveMealType(record) {
  return record.mealTypeOverride || record.mealType || MealType.SNACK
}

export function isMealTypeValid(mealType) {
  return Object.values(MealType).includes(mealType)
}

export function getMealTypeInfo(mealType) {
  return {
    type: mealType,
    label: MealTypeLabels[mealType] || '🍪 零食',
    timeRange: MealTypeTimeRanges[mealType] || null,
  }
}

export function getAllMealTypes() {
  return Object.values(MealType).map(type => getMealTypeInfo(type))
}

export function getMealTypeDisplay(mealTypeOverride, mealType) {
  const effective = mealTypeOverride || mealType
  return getMealTypeInfo(effective)
}

export function convertLegacyMealType(oldType) {
  const mapping = {
    breakfast: MealType.BREAKFAST,
    lunch: MealType.LUNCH,
    dinner: MealType.DINNER,
    snack: MealType.SNACK,
  }
  return mapping[oldType] || MealType.SNACK
}
