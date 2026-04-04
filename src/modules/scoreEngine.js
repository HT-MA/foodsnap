import { AnnotationType, MealType } from '../types'

const SCORE_RULES = {
  protein: {
    name: '蛋白质',
    description: '肉类、蛋类、豆制品',
    positive: true,
    points: 10,
    keywords: ['肉', '鸡', '牛', '猪', '鱼', '虾', '羊', '蛋', '豆腐', '豆皮', '豆干', '排骨', '鸡翅', '牛排'],
    annotationTypes: [AnnotationType.MEAT],
  },
  vegetable: {
    name: '蔬菜',
    description: '绿叶菜、根茎类、菌菇',
    positive: true,
    points: 10,
    keywords: ['菜', '蔬菜', '绿叶', '菠菜', '白菜', '萝卜', '土豆', '番茄', '黄瓜', '蘑菇', '香菇', '木耳'],
    annotationTypes: [AnnotationType.VEGETABLE],
  },
  staple: {
    name: '主食',
    description: '米饭、面条、面包等',
    positive: false,
    points: 0,
    keywords: ['饭', '面条', '面包', '馒头', '包子', '饺子', '粥', '粉', '薯'],
    annotationTypes: [AnnotationType.STAPLE],
  },
  highSodium: {
    name: '高钠',
    description: '腌制品、方便食品',
    positive: false,
    points: -10,
    keywords: ['咸', '腌', '腊', '方便面', '火腿', '罐头', '薯片', '辣条'],
  },
  highSugar: {
    name: '高糖',
    description: '甜食、含糖饮料',
    positive: false,
    points: -8,
    keywords: ['糖', '甜', '蛋糕', '奶茶', '可乐', '冰淇淋', '巧克力'],
  },
  fried: {
    name: '油炸',
    description: '油炸食品',
    positive: false,
    points: -5,
    keywords: ['炸', '油炸', '炒', '煎'],
  },
  lateDinner: {
    name: '晚间进食',
    description: '晚餐过晚或夜宵',
    positive: false,
    points: -5,
    mealTypes: [MealType.NIGHT_SNACK],
  },
  breakfast: {
    name: '规律早餐',
    description: '有早餐习惯',
    positive: true,
    points: 5,
    mealTypes: [MealType.BREAKFAST],
  },
}

const BASE_SCORE = 60
const MAX_SCORE = 100
const MIN_SCORE = 0

function analyzeKeywords(description, annotations = []) {
  const results = []
  const desc = description?.toLowerCase() || ''

  for (const [ruleKey, rule] of Object.entries(SCORE_RULES)) {
    if (rule.keywords) {
      const hasKeyword = rule.keywords.some(kw => desc.includes(kw) || description?.includes(kw))
      if (hasKeyword) {
        results.push({
          rule: ruleKey,
          ...rule,
          matched: hasKeyword,
        })
      }
    }
  }

  return results
}

function analyzeAnnotations(annotations = []) {
  const results = []
  const annotationTypes = annotations.map(a => a.type)

  for (const [ruleKey, rule] of Object.entries(SCORE_RULES)) {
    if (rule.annotationTypes) {
      const hasAnnotation = rule.annotationTypes.some(t => annotationTypes.includes(t))
      if (hasAnnotation) {
        results.push({
          rule: ruleKey,
          ...rule,
          matched: true,
          source: 'annotation',
        })
      }
    }
  }

  return results
}

function analyzeMealType(mealType) {
  const results = []

  for (const [ruleKey, rule] of Object.entries(SCORE_RULES)) {
    if (rule.mealTypes && rule.mealTypes.includes(mealType)) {
      results.push({
        rule: ruleKey,
        ...rule,
        matched: true,
      })
    }
  }

  return results
}

export function calculateScore(record) {
  const { description, mealType, imageAnnotations = [] } = record

  const keywordResults = analyzeKeywords(description, imageAnnotations)
  const annotationResults = analyzeAnnotations(imageAnnotations)
  const mealTypeResults = analyzeMealType(mealType)

  const allResults = [...keywordResults, ...annotationResults, ...mealTypeResults]
  const uniqueResults = []
  const seenRules = new Set()

  for (const result of allResults) {
    if (!seenRules.has(result.rule)) {
      seenRules.add(result.rule)
      uniqueResults.push(result)
    }
  }

  let totalScore = BASE_SCORE

  for (const result of uniqueResults) {
    if (result.positive) {
      totalScore += result.points
    } else {
      totalScore += result.points
    }
  }

  totalScore = Math.max(MIN_SCORE, Math.min(MAX_SCORE, totalScore))

  const breakdown = uniqueResults.map(r => ({
    rule: r.rule,
    name: r.name,
    description: r.description,
    points: r.points,
    isPositive: r.positive,
    matched: r.matched,
  }))

  return {
    score: totalScore,
    breakdown,
    baseScore: BASE_SCORE,
  }
}

export function generateSuggestions(score, breakdown) {
  const suggestions = []

  if (score >= 85) {
    suggestions.push({
      type: 'praise',
      text: '太棒了！继续保持这种健康的饮食习惯！',
    })
    return suggestions
  }

  if (score >= 70) {
    suggestions.push({
      type: 'encourage',
      text: '整体不错，可以尝试增加蔬菜种类，让营养更均衡。',
    })
  }

  const hasProtein = breakdown.some(b => b.rule === 'protein' && b.matched)
  const hasVegetable = breakdown.some(b => b.rule === 'vegetable' && b.matched)
  const hasHighSodium = breakdown.some(b => b.rule === 'highSodium' && b.matched)
  const hasHighSugar = breakdown.some(b => b.rule === 'highSugar' && b.matched)
  const hasFried = breakdown.some(b => b.rule === 'fried' && b.matched)
  const isLateDinner = breakdown.some(b => b.rule === 'lateDinner' && b.matched)

  if (!hasProtein && !hasVegetable) {
    suggestions.push({
      type: 'add',
      text: '建议增加蛋白质和蔬菜的摄入，保持营养均衡。',
    })
  } else if (!hasVegetable) {
    suggestions.push({
      type: 'add',
      text: '缺少蔬菜，建议每餐都搭配一些绿叶蔬菜。',
    })
  } else if (!hasProtein) {
    suggestions.push({
      type: 'add',
      text: '蛋白质摄入不足，建议增加肉类、蛋类或豆制品。',
    })
  }

  if (hasHighSodium) {
    suggestions.push({
      type: 'reduce',
      text: '高钠食品可能增加肾脏负担，建议减少腌制食品的摄入。',
    })
  }

  if (hasHighSugar) {
    suggestions.push({
      type: 'reduce',
      text: '高糖食品摄入过多，注意控制甜食和含糖饮料。',
    })
  }

  if (hasFried) {
    suggestions.push({
      type: 'reduce',
      text: '油炸食品热量较高，建议使用蒸、煮、炖等烹饪方式。',
    })
  }

  if (isLateDinner) {
    suggestions.push({
      type: 'timing',
      text: '夜宵可能影响消化和睡眠，建议提前晚餐时间或减少夜宵。',
    })
  }

  if (suggestions.length === 0) {
    suggestions.push({
      type: 'general',
      text: '保持记录饮食的好习惯，关注营养均衡。',
    })
  }

  return suggestions
}

export function analyzeFood(description, annotations = []) {
  const record = {
    description,
    mealType: MealType.SNACK,
    imageAnnotations: annotations,
  }

  const { score, breakdown } = calculateScore(record)
  const suggestions = generateSuggestions(score, breakdown)

  const typeResult = analyzeFoodType(description, annotations)

  return {
    type: typeResult.type,
    typeLabel: typeResult.label,
    score,
    breakdown,
    suggestions,
    comment: generateComment(score, typeResult.type),
  }
}

function analyzeFoodType(description, annotations = []) {
  const desc = description?.toLowerCase() || ''

  const meatKeywords = ['肉', '鸡', '牛', '猪', '鱼', '虾', '羊', '鸭', '鹅', '蟹', '排骨', '鸡翅', '牛排', '猪排', '鸡腿']
  const vegKeywords = ['菜', '蔬菜', '绿叶', '菠菜', '白菜', '萝卜', '番茄', '黄瓜', '蘑菇', '香菇']

  const hasMeat = meatKeywords.some(kw => desc.includes(kw) || description?.includes(kw))
  const hasVeg = vegKeywords.some(kw => desc.includes(kw) || description?.includes(kw))

  const annotationTypes = annotations.map(a => a.type)
  const hasMeatAnnotation = annotationTypes.includes(AnnotationType.MEAT)
  const hasVegAnnotation = annotationTypes.includes(AnnotationType.VEGETABLE)

  const isMeat = hasMeat || hasMeatAnnotation
  const isVeg = hasVeg || hasVegAnnotation

  if (isMeat && isVeg) {
    return { type: 'mixed', label: '🥗 荤素搭配' }
  }
  if (isMeat) {
    return { type: 'meat', label: '🥩 肉食为主' }
  }
  if (isVeg) {
    return { type: 'vegetarian', label: '🥬 素食为主' }
  }

  return { type: 'unknown', label: '🍪 其他' }
}

function generateComment(score, foodType) {
  if (score >= 90) {
    return '营养均衡，非常健康！继续保持！'
  }
  if (score >= 80) {
    return foodType === 'meat'
      ? '蛋白质丰富，营养不错'
      : '饮食清淡健康，非常好'
  }
  if (score >= 70) {
    return '搭配比较均衡，可以继续保持'
  }
  if (score >= 60) {
    return '有些单调，建议增加蔬菜种类'
  }
  return '需要注意营养均衡，减少高盐高糖食品'
}

export function getScoreGrade(score) {
  if (score >= 90) return { grade: 'A', label: '优秀', color: 'text-green-500' }
  if (score >= 80) return { grade: 'B', label: '良好', color: 'text-emerald-500' }
  if (score >= 70) return { grade: 'C', label: '中等', color: 'text-yellow-500' }
  if (score >= 60) return { grade: 'D', label: '及格', color: 'text-orange-500' }
  return { grade: 'F', label: '不及格', color: 'text-red-500' }
}

export function shouldShowSuggestions(score) {
  return score < 70
}
