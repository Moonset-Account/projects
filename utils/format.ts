export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export function formatWeight(weight: number, unit: string = 'kg'): string {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(weight) + ` ${unit}`
}

export function formatLargeNumber(num: number): string {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + ' 亿'
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(2) + ' 万'
  }
  return num.toLocaleString('zh-CN')
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

export function generateRecordNo(prefix: string = 'W'): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${prefix}${year}${month}${day}${random}`
}

export function generateSettlementNo(): string {
  return generateRecordNo('S')
}

export function calculateNetWeight(grossWeight: number, tareWeight: number): number {
  return Math.max(0, grossWeight - tareWeight)
}

export function calculateTotalAmount(netWeight: number, unitPrice: number): number {
  return netWeight * unitPrice
}

export function calculateRebate(netWeight: number, rebateRules: Array<{ minWeight: number; maxWeight?: number; rebateAmount: number; rebateType: string }>): number {
  for (const rule of rebateRules) {
    const isInRange = netWeight >= rule.minWeight && 
      (rule.maxWeight === undefined || netWeight < rule.maxWeight)
    
    if (isInRange) {
      if (rule.rebateType === 'per_kg') {
        return netWeight * rule.rebateAmount
      }
      return rule.rebateAmount
    }
  }
  return 0
}
