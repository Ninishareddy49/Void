/**
 * Financial Calculation Utilities for What-If Time Machine
 */

export interface ProjectionResult {
  month: number
  year: number
  currentPath: number
  alternatePath: number
  difference: number
}

export interface WhatIfScenario {
  name: string
  description: string
  monthlyChange: number // Positive = save more, Negative = spend more
  icon: string
}

/**
 * Calculate future value with monthly contributions
 * FV = P * (1 + r)^n + PMT * [((1 + r)^n - 1) / r]
 * 
 * @param principal Starting balance
 * @param monthlyContribution Amount added each month
 * @param annualRate Annual interest/return rate (decimal, e.g., 0.12 for 12%)
 * @param months Number of months to project
 */
export function calculateFutureValue(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  months: number
): number {
  const monthlyRate = annualRate / 12
  
  if (monthlyRate === 0) {
    return principal + (monthlyContribution * months)
  }
  
  const compoundedPrincipal = principal * Math.pow(1 + monthlyRate, months)
  const compoundedContributions = monthlyContribution * 
    ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
  
  return compoundedPrincipal + compoundedContributions
}

/**
 * Generate month-by-month projection for charting
 */
export function generateProjection(
  startingBalance: number,
  currentMonthlySavings: number,
  additionalMonthlySavings: number,
  annualRate: number,
  years: number
): ProjectionResult[] {
  const results: ProjectionResult[] = []
  const totalMonths = years * 12
  const now = new Date()
  
  for (let i = 0; i <= totalMonths; i += (years <= 5 ? 1 : 3)) {
    const currentPath = calculateFutureValue(
      startingBalance,
      currentMonthlySavings,
      annualRate,
      i
    )
    
    const alternatePath = calculateFutureValue(
      startingBalance,
      currentMonthlySavings + additionalMonthlySavings,
      annualRate,
      i
    )
    
    const futureDate = new Date(now)
    futureDate.setMonth(futureDate.getMonth() + i)
    
    results.push({
      month: futureDate.getMonth() + 1,
      year: futureDate.getFullYear(),
      currentPath: Math.round(currentPath),
      alternatePath: Math.round(alternatePath),
      difference: Math.round(alternatePath - currentPath)
    })
  }
  
  return results
}

/**
 * Calculate total wealth at retirement
 */
export function calculateRetirementWealth(
  currentAge: number,
  retirementAge: number,
  currentSavings: number,
  monthlySavings: number,
  annualReturn: number
): number {
  const yearsToRetirement = retirementAge - currentAge
  const months = yearsToRetirement * 12
  
  return calculateFutureValue(currentSavings, monthlySavings, annualReturn, months)
}

/**
 * Preset What-If Scenarios
 */
export const presetScenarios: WhatIfScenario[] = [
  {
    name: 'Skip Daily Coffee',
    description: 'Save ₹150/day by making coffee at home',
    monthlyChange: 4500, // ₹150 × 30 days
    icon: '☕'
  },
  {
    name: 'Cancel Unused Subscriptions',
    description: 'Cancel 2-3 streaming services you rarely use',
    monthlyChange: 500,
    icon: '📺'
  },
  {
    name: 'Pack Lunch',
    description: 'Bring lunch to work 3 days a week',
    monthlyChange: 3000,
    icon: '🍱'
  },
  {
    name: 'Switch to Public Transport',
    description: 'Use metro/bus instead of cab twice a week',
    monthlyChange: 2000,
    icon: '🚇'
  },
  {
    name: 'Aggressive Saver',
    description: 'Commit to saving ₹10,000 extra per month',
    monthlyChange: 10000,
    icon: '💰'
  },
  {
    name: 'Side Hustle',
    description: 'Earn ₹15,000 extra from freelancing',
    monthlyChange: 15000,
    icon: '💼'
  }
]

/**
 * Format currency in Indian Rupees
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
}

/**
 * Format large numbers in Indian notation (Lakhs, Crores)
 */
export function formatIndianNumber(num: number): string {
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`
  } else if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} L`
  } else if (num >= 1000) {
    return `₹${(num / 1000).toFixed(1)}K`
  }
  return `₹${num.toFixed(0)}`
}
