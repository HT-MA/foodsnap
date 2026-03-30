const STORAGE_KEY = 'foodsnap_records'

const foodTemplates = [
  { description: '红烧牛肉面', type: 'meat', score: 68, comment: '偏油腻，建议少喝汤', category: 'lunch' },
  { description: '鸡胸肉沙拉', type: 'meat', score: 90, comment: '高蛋白低脂，非常健康 👍', category: 'lunch' },
  { description: '番茄炒蛋 + 米饭', type: 'meat', score: 82, comment: '经典搭配，营养均衡', category: 'dinner' },
  { description: '麻辣香锅', type: 'meat', score: 62, comment: '热量较高 ⚠️，偶尔吃没问题', category: 'dinner' },
  { description: '寿司拼盘', type: 'meat', score: 85, comment: '海鲜富含优质蛋白', category: 'lunch' },
  { description: '炸鸡 + 可乐', type: 'meat', score: 58, comment: '高热量高糖，建议少点外卖', category: 'snack' },
  { description: '青菜豆腐汤', type: 'vegetarian', score: 88, comment: '清淡健康，蔬菜摄入不错 🌱', category: 'dinner' },
  { description: '蒜蓉烤鱼', type: 'meat', score: 72, comment: '蛋白质丰富，但蒜蓉油偏多', category: 'dinner' },
  { description: '意大利面 Pesto Pasta', type: 'vegetarian', score: 78, comment: '碳水偏高，可以加点蔬菜', category: 'lunch' },
  { description: '汉堡薯条套餐', type: 'meat', score: 55, comment: '典型快餐，热量超标 ⚠️', category: 'lunch' },
  { description: '燕麦粥 + 水果', type: 'vegetarian', score: 92, comment: '优质早餐，膳食纤维丰富', category: 'breakfast' },
  { description: '豆浆油条', type: 'vegetarian', score: 70, comment: '传统早餐，油条建议少吃', category: 'breakfast' },
  { description: '三明治 + 拿铁', type: 'meat', score: 80, comment: '西式简餐，搭配合理', category: 'breakfast' },
  { description: '宫保鸡丁盖饭', type: 'meat', score: 74, comment: '蛋白质不错，但盖饭碳水偏高', category: 'lunch' },
  { description: '蔬菜沙拉 Bowl', type: 'vegetarian', score: 91, comment: '非常健康，继续保持 🌱', category: 'lunch' },
  { description: '排骨米饭', type: 'meat', score: 65, comment: '油脂偏高，建议搭配蔬菜', category: 'dinner' },
  { description: '水果酸奶杯', type: 'vegetarian', score: 86, comment: '优质加餐，益生菌加分', category: 'snack' },
  { description: '虾仁炒饭', type: 'meat', score: 76, comment: '虾仁优质蛋白，炒饭稍油', category: 'lunch' },
  { description: '凉拌黄瓜 + 粥', type: 'vegetarian', score: 89, comment: '清淡养胃，适合晚餐', category: 'dinner' },
  { description: '牛排 + 红酒', type: 'meat', score: 83, comment: '优质红肉，适量红酒有益', category: 'dinner' },
  { description: '全麦面包 + 牛油果', type: 'vegetarian', score: 93, comment: '健康脂肪 + 膳食纤维，满分早餐', category: 'breakfast' },
  { description: '麻辣烫', type: 'meat', score: 64, comment: '汤底钠含量高，建议少喝汤', category: 'dinner' },
  { description: '紫菜蛋花汤 + 馒头', type: 'meat', score: 81, comment: '简单清淡，适合晚餐', category: 'dinner' },
  { description: '手抓饼 + 鸡蛋', type: 'meat', score: 67, comment: '手抓饼油脂较高，偶尔吃', category: 'breakfast' },
  { description: '抹茶蛋糕 + 奶茶', type: 'vegetarian', score: 60, comment: '糖分较高，建议作为偶尔奖励', category: 'snack' },
  { description: '酸菜鱼', type: 'meat', score: 71, comment: '鱼肉优质蛋白，酸菜钠偏高', category: 'dinner' },
  { description: '素菜包子 + 豆浆', type: 'vegetarian', score: 84, comment: '传统健康早餐，营养均衡', category: 'breakfast' },
  { description: '烤鸡腿饭', type: 'meat', score: 73, comment: '蛋白质丰富，但烤制注意控制', category: 'lunch' },
  { description: '坚果能量棒', type: 'vegetarian', score: 87, comment: '优质零食，补充能量', category: 'snack' },
  { description: '水煮鱼片', type: 'meat', score: 69, comment: '鱼肉健康但油多辣多，注意适量', category: 'dinner' },
]

const timeRanges = {
  breakfast: { start: 7, end: 9 },
  lunch: { start: 11, end: 13.5 },
  dinner: { start: 17.5, end: 20 },
  snack: [
    { start: 10, end: 10.5 },
    { start: 15, end: 16 },
    { start: 21, end: 22 },
  ],
}

function randomInRange(min, max) {
  return min + Math.random() * (max - min)
}

function randomTime(category) {
  if (category === 'snack') {
    const ranges = timeRanges.snack
    const range = ranges[Math.floor(Math.random() * ranges.length)]
    const hour = randomInRange(range.start, range.end)
    const h = Math.floor(hour)
    const m = Math.floor((hour - h) * 60)
    return { h, m }
  }
  const range = timeRanges[category]
  const hour = randomInRange(range.start, range.end)
  const h = Math.floor(hour)
  const m = Math.floor((hour - h) * 60)
  return { h, m }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function generateMockData() {
  const now = new Date()
  const records = []

  const shuffled = shuffle(foodTemplates)
  let templateIndex = 0

  const dailyCounts = [5, 4, 6, 3, 5]

  for (let dayOffset = 4; dayOffset >= 0; dayOffset--) {
    const date = new Date(now)
    date.setDate(date.getDate() - dayOffset)
    date.setHours(0, 0, 0, 0)

    const count = dailyCounts[4 - dayOffset]
    const meals = ['breakfast', 'lunch', 'dinner']
    const slots = [...meals]

    while (slots.length < count) {
      slots.push('snack')
    }

    const shuffledSlots = shuffle(slots)

    for (let i = 0; i < count; i++) {
      const template = shuffled[templateIndex % shuffled.length]
      templateIndex++

      const { h, m } = randomTime(shuffledSlots[i])
      const createdAt = new Date(date)
      createdAt.setHours(h, m, Math.floor(Math.random() * 60), 0)

      const scoreVariation = Math.floor(randomInRange(-3, 3))
      const finalScore = Math.min(100, Math.max(50, template.score + scoreVariation))

      const seed = Math.floor(Math.random() * 1000)

      records.push({
        id: generateId() + Math.random().toString(36).substr(2, 4),
        image: `https://picsum.photos/seed/${seed}/400/300`,
        description: template.description,
        type: template.type,
        score: finalScore,
        comment: template.comment,
        createdAt: createdAt.toISOString(),
      })
    }
  }

  records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return records
}

export function resetMockData() {
  const data = generateMockData()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  return data
}
