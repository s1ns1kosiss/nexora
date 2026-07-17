export type Plan = 'free' | 'starter' | 'professional' | 'enterprise'

export type ProjectStatus = 'draft' | 'in_analysis' | 'completed' | 'archived'

export type Role = 'owner' | 'admin' | 'member' | 'viewer'

export type MessageRole = 'user' | 'assistant' | 'system'

export type ComplexityLevel = 'low' | 'medium' | 'high' | 'critical'

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface Organization {
  id: string
  name: string
  plan: Plan
  createdAt: string
}

export interface Membership {
  userId: string
  organizationId: string
  role: Role
}

export interface Project {
  id: string
  organizationId: string
  name: string
  description: string
  status: ProjectStatus
  complexityScore: number
  createdAt: string
}

export interface Requirement {
  id: string
  projectId: string
  content: string
  analysisResult: string | null
  createdAt: string
}

export interface Conversation {
  id: string
  projectId: string
  messages: Message[]
  createdAt: string
}

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  createdAt: string
}

export interface Architecture {
  id: string
  projectId: string
  frontend: string
  backend: string
  database: string
  infrastructure: string
  reasoning: string
  createdAt: string
}

export interface CostEstimate {
  id: string
  projectId: string
  developmentCost: number
  infrastructureCost: number
  maintenanceCost: number
  confidenceScore: number
  assumptions: string
  createdAt: string
}

export interface Report {
  id: string
  projectId: string
  content: string
  createdAt: string
}

export interface AIAnalysisResult {
  projectType: string
  modules: string[]
  complexity: ComplexityLevel
  missingInformation: string[]
}

export interface ArchitectureRecommendation {
  frontend: { recommendation: string; reasoning: string }
  backend: { recommendation: string; reasoning: string }
  database: { recommendation: string; reasoning: string }
  infrastructure: { recommendation: string; reasoning: string }
}

export interface FinancialEstimate {
  developmentCost: number
  infrastructureCost: number
  maintenanceCost: number
  tco: number
  assumptions: string[]
  currency: string
}

export interface RiskAssessment {
  overall: RiskLevel
  technicalComplexity: { level: RiskLevel; reason: string; recommendation: string }
  security: { level: RiskLevel; reason: string; recommendation: string }
  dependencies: { level: RiskLevel; reason: string; recommendation: string }
  scalability: { level: RiskLevel; reason: string; recommendation: string }
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  organizationName: string
}

export interface AuthResponse {
  token: string
  user: User
  organization: Organization
}
