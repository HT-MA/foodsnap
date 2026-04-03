export function analyzeFood(description) {
  const meatKeywords = ['肉', '鸡', '牛', '猪', '鱼', '虾', '羊', '鸭', '鹅', '蟹', '排骨', '鸡翅', '牛排', '猪排', '鸡腿', '烤肉', '炸鸡', '三文鱼', '龙虾', '培根', '香肠', '火腿', '牛肉', '猪肉', '羊肉', '鸡肉', '鸭肉', '鹅肉', '鱼肉', '虾仁']
  
  const isMeat = meatKeywords.some(keyword => description.includes(keyword))
  
  const score = Math.floor(Math.random() * 41) + 60
  
  const comment = isMeat
    ? (score >= 80 ? '蛋白质丰富，营养均衡' : '偏油腻，建议搭配蔬菜')
    : (score >= 80 ? '非常健康，继续保持' : '比较清淡，营养稍显单一')

  return {
    type: isMeat ? 'meat' : 'vegetarian',
    score,
    comment,
  }
}

export function analyzeMealType(description) {
  const breakfastKeywords = ['早餐', '早饭', '豆浆', '油条', '包子', '馒头', '粥', '煎饼', '面包', '牛奶', '麦片', '鸡蛋', '三明治']
  const lunchKeywords = ['午餐', '中饭', '午饭']
  const dinnerKeywords = ['晚餐', '晚饭', '夜宵']
  const snackKeywords = ['零食', '小吃', '点心', '水果', '坚果', '酸奶']

  const desc = description.toLowerCase()
  
  if (breakfastKeywords.some(k => desc.includes(k)) || breakfastKeywords.some(k => description.includes(k))) {
    return 'breakfast'
  }
  if (lunchKeywords.some(k => desc.includes(k)) || lunchKeywords.some(k => description.includes(k))) {
    return 'lunch'
  }
  if (dinnerKeywords.some(k => desc.includes(k)) || dinnerKeywords.some(k => description.includes(k))) {
    return 'dinner'
  }
  if (snackKeywords.some(k => desc.includes(k)) || snackKeywords.some(k => description.includes(k))) {
    return 'snack'
  }
  
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 10) return 'breakfast'
  if (hour >= 10 && hour < 14) return 'lunch'
  if (hour >= 17 && hour < 21) return 'dinner'
  return 'snack'
}
