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
