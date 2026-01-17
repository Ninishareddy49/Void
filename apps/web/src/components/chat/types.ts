export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatWidget {
  type: 'chart' | 'table' | 'action' | 'goal' | 'alert'
  chartType?: 'line' | 'bar' | 'pie' | 'area' | 'donut'
  title?: string
  data?: Array<{ name: string; value: number }>
  colors?: string[]
  description?: string
  // Table specific
  headers?: string[]
  rows?: string[][]
  footer?: string
  // Other widgets
  options?: Record<string, unknown>
  actions?: ActionButton[]
  progress?: number
  goal?: string
  alertType?: 'warning' | 'success' | 'info'
  alertMessage?: string
}

export interface ActionButton {
  label: string
  icon?: string
  action: string
  variant?: 'primary' | 'secondary' | 'danger'
}

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: Date
  widgets: ChatWidget[]
  imageUrl?: string
  source?: 'gemini' | 'fallback' | 'system'
}

export interface ChatContext {
  userId: string
  totalBalance?: number
  monthlyIncome?: number
  monthlyExpenses?: number
  investmentValue?: number
  creditScore?: number
  subscriptionCount?: number
  topCategories?: { name: string; amount: number }[]
  recentTransactions?: { description: string; amount: number; date: string }[]
}

export type ChatResponseLength = 'minimal' | 'default' | 'extensive'

export interface ChatOptions {
  responseLength: ChatResponseLength
  generateVisuals: boolean
}
