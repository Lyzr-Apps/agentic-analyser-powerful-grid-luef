'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import {
  RiDashboardLine,
  RiHistoryLine,
  RiSettings4Line,
  RiUploadCloud2Line,
  RiFileTextLine,
  RiSearchLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiArrowRightSLine,
  RiArrowLeftSLine,
  RiCloseLine,
  RiCheckLine,
  RiAlertLine,
  RiInformationLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiMenuLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiDownload2Line,
  RiFilterLine,
  RiFileChartLine,
  RiShieldCheckLine,
  RiLineChartLine,
  RiBarChartLine,
  RiCalendarLine,
  RiTimeLine,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiToggleLine,
  RiToggleFill,
  RiPlayLine,
  RiStopLine,
  RiRefreshLine,
  RiDatabase2Line,
  RiPulseLine,
  RiFileDownloadLine,
  RiCheckboxCircleLine,
  RiSparklingLine
} from 'react-icons/ri'

// ────────────────────── TypeScript Interfaces ──────────────────────

interface CleaningLogEntry {
  field: string
  issue: string
  action: string
  count: number
}

interface DataCleaning {
  total_records_raw: number
  total_records_clean: number
  duplicates_removed: number
  missing_values_handled: number
  data_quality_score: number
  cleaning_log: CleaningLogEntry[]
  clean_data_summary: string
}

interface Anomaly {
  id: string
  transaction_date: string
  description: string
  amount: number
  category: string
  anomaly_type: string
  severity: string
  severity_score: number
  explanation: string
  recommendation: string
}

interface AnomalyDetection {
  total_transactions_analyzed: number
  total_anomalies_found: number
  critical_count: number
  warning_count: number
  info_count: number
  anomalies: Anomaly[]
  summary: string
}

interface RevenueForecast {
  period: string
  projected_value: number
  change_percentage: number
  confidence: string
}

interface SpendingProjection {
  category: string
  current_average: number
  projected_average: number
  change_percentage: number
  trend: string
}

interface SeasonalPattern {
  pattern_name: string
  description: string
  period: string
  impact: string
}

interface Forecasting {
  forecast_period: string
  overall_trend: string
  trend_direction: string
  growth_rate_percentage: number
  forecast_confidence: string
  revenue_forecasts: RevenueForecast[]
  spending_projections: SpendingProjection[]
  seasonal_patterns: SeasonalPattern[]
  recommendations: string[]
  summary: string
}

interface Report {
  report_title: string
  generated_date: string
  executive_summary: string
  data_quality_section: string
  anomaly_analysis_section: string
  forecast_insights_section: string
  key_findings: string[]
  recommendations: string[]
  conclusion: string
  overall_risk_level: string
  analysis_confidence: string
}

interface AnalysisResult {
  analysis_id: string
  analysis_date: string
  file_name: string
  data_cleaning: DataCleaning
  anomaly_detection: AnomalyDetection
  forecasting: Forecasting
  report: Report
}

interface AnalysisHistoryItem {
  id: string
  date: string
  fileName: string
  recordsAnalyzed: number
  anomaliesCount: number
  dataQualityScore: number
  status: 'completed' | 'failed'
  result: AnalysisResult
  moduleOutputs?: { artifact_files?: { file_url: string }[] }
}

// ────────────────────── Constants ──────────────────────

const ANALYSIS_COORDINATOR_ID = '699f025926e7995ef053938c'

const AGENTS = [
  { id: '699f025926e7995ef053938c', name: 'Analysis Coordinator', role: 'Manager - orchestrates all sub-agents', primary: true },
  { id: '699f02344411dca7c441c31c', name: 'Data Cleaning Agent', role: 'Cleans and transforms raw data' },
  { id: '699f0235aa1e0d47921de85d', name: 'Anomaly Detection Agent', role: 'Detects statistical outliers' },
  { id: '699f023526e7995ef0539370', name: 'Forecasting Agent', role: 'Generates predictions and trends' },
  { id: '699f02354411dca7c441c31e', name: 'Report Generation Agent', role: 'Compiles narrative report (PDF)' },
]

const ANALYSIS_STEPS = [
  'Cleaning data...',
  'Detecting anomalies...',
  'Forecasting patterns...',
  'Generating report...',
]

const THEME_VARS = {
  '--background': '220 15% 97%',
  '--foreground': '220 20% 15%',
  '--card': '0 0% 100%',
  '--card-foreground': '220 20% 15%',
  '--primary': '220 75% 50%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '220 12% 92%',
  '--secondary-foreground': '220 20% 20%',
  '--accent': '160 65% 40%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 70% 50%',
  '--destructive-foreground': '0 0% 100%',
  '--muted': '220 10% 90%',
  '--muted-foreground': '220 12% 50%',
  '--border': '220 15% 88%',
  '--ring': '220 75% 50%',
  '--radius': '0.125rem',
} as React.CSSProperties

const SAMPLE_DATA: AnalysisResult = {
  analysis_id: 'FIN-2026-0218-001',
  analysis_date: '2026-02-18T14:30:00Z',
  file_name: 'Q4_2025_transactions.csv',
  data_cleaning: {
    total_records_raw: 15842,
    total_records_clean: 15210,
    duplicates_removed: 387,
    missing_values_handled: 245,
    data_quality_score: 94.2,
    cleaning_log: [
      { field: 'transaction_date', issue: 'Invalid date format', action: 'Standardized to ISO 8601', count: 89 },
      { field: 'amount', issue: 'Missing values', action: 'Imputed from category median', count: 156 },
      { field: 'category', issue: 'Duplicate entries', action: 'Removed exact duplicates', count: 387 },
      { field: 'currency', issue: 'Mixed currency codes', action: 'Standardized to USD', count: 42 },
      { field: 'vendor_name', issue: 'Inconsistent naming', action: 'Normalized vendor names', count: 203 },
    ],
    clean_data_summary: 'Successfully cleaned 15,842 records. Removed 387 duplicates, handled 245 missing values, and normalized date/currency formats. Final dataset contains 15,210 clean records with a data quality score of 94.2%.',
  },
  anomaly_detection: {
    total_transactions_analyzed: 15210,
    total_anomalies_found: 23,
    critical_count: 3,
    warning_count: 8,
    info_count: 12,
    anomalies: [
      { id: 'ANO-001', transaction_date: '2025-10-15', description: 'Large vendor payment - Acme Corp', amount: 245000.00, category: 'Vendor Payments', anomaly_type: 'Amount Outlier', severity: 'critical', severity_score: 9.2, explanation: 'This payment exceeds the 99th percentile for vendor payments by 340%. No matching purchase order found in the system.', recommendation: 'Verify this payment against procurement records. Flag for management review if no matching PO exists.' },
      { id: 'ANO-002', transaction_date: '2025-11-03', description: 'Duplicate wire transfer - XYZ Ltd', amount: 78500.00, category: 'Wire Transfers', anomaly_type: 'Duplicate Transaction', severity: 'critical', severity_score: 8.8, explanation: 'Identical amount, recipient, and reference number found in two separate transactions 3 days apart.', recommendation: 'Contact bank immediately to verify. Initiate chargeback process if confirmed duplicate.' },
      { id: 'ANO-003', transaction_date: '2025-12-22', description: 'After-hours payroll batch', amount: 892000.00, category: 'Payroll', anomaly_type: 'Timing Anomaly', severity: 'critical', severity_score: 8.5, explanation: 'Payroll batch processed at 11:47 PM on a Sunday, outside normal processing windows. Amount is 15% higher than the rolling 6-month average.', recommendation: 'Review payroll authorization logs. Confirm with HR that the amount and timing are legitimate.' },
      { id: 'ANO-004', transaction_date: '2025-10-28', description: 'Unusual expense category spike', amount: 34200.00, category: 'Travel & Entertainment', anomaly_type: 'Category Spike', severity: 'warning', severity_score: 7.1, explanation: 'Travel expenses for October are 280% above the monthly average. Multiple transactions from the same employee.', recommendation: 'Request itemized receipts and travel justification from the department head.' },
      { id: 'ANO-005', transaction_date: '2025-11-15', description: 'Round-number payment pattern', amount: 50000.00, category: 'Consulting Fees', anomaly_type: 'Pattern Anomaly', severity: 'warning', severity_score: 6.5, explanation: 'Series of exactly $50,000 payments to the same consultant over 4 consecutive months. Round-number patterns can indicate estimated rather than actual billing.', recommendation: 'Request detailed invoices with hourly breakdowns from the consulting firm.' },
      { id: 'ANO-006', transaction_date: '2025-12-01', description: 'New vendor high-value transaction', amount: 125000.00, category: 'Software Licenses', anomaly_type: 'New Vendor', severity: 'warning', severity_score: 6.2, explanation: 'First transaction with this vendor. Amount exceeds $100K threshold for new vendor review.', recommendation: 'Ensure vendor due diligence and approval process was completed before payment release.' },
    ],
    summary: 'Detected 23 anomalies across 15,210 transactions. 3 critical issues require immediate attention, including a potential duplicate wire transfer of $78,500 and an unauthorized vendor payment of $245,000. 8 warning-level items identified for review.',
  },
  forecasting: {
    forecast_period: 'Q1 2026 - Q4 2026',
    overall_trend: 'Revenue is projected to grow moderately with seasonal fluctuations. Operating expenses expected to increase by 8.2% driven by expansion costs.',
    trend_direction: 'upward',
    growth_rate_percentage: 12.4,
    forecast_confidence: 'High (87%)',
    revenue_forecasts: [
      { period: 'Q1 2026', projected_value: 4250000, change_percentage: 8.2, confidence: 'High' },
      { period: 'Q2 2026', projected_value: 4580000, change_percentage: 7.8, confidence: 'High' },
      { period: 'Q3 2026', projected_value: 4120000, change_percentage: -10.0, confidence: 'Medium' },
      { period: 'Q4 2026', projected_value: 5100000, change_percentage: 23.8, confidence: 'Medium' },
    ],
    spending_projections: [
      { category: 'Payroll', current_average: 890000, projected_average: 945000, change_percentage: 6.2, trend: 'increasing' },
      { category: 'Technology', current_average: 245000, projected_average: 310000, change_percentage: 26.5, trend: 'increasing' },
      { category: 'Facilities', current_average: 180000, projected_average: 175000, change_percentage: -2.8, trend: 'stable' },
      { category: 'Marketing', current_average: 320000, projected_average: 380000, change_percentage: 18.8, trend: 'increasing' },
      { category: 'Travel', current_average: 85000, projected_average: 72000, change_percentage: -15.3, trend: 'decreasing' },
    ],
    seasonal_patterns: [
      { pattern_name: 'Q4 Revenue Surge', description: 'Revenue consistently peaks in Q4, driven by year-end contract renewals and holiday-season client activity.', period: 'October - December', impact: 'High - accounts for 35% of annual revenue' },
      { pattern_name: 'Q3 Summer Dip', description: 'Moderate revenue decline during summer months due to reduced client engagement and vacation schedules.', period: 'July - September', impact: 'Medium - 10-15% revenue decrease' },
      { pattern_name: 'January Expense Spike', description: 'Annual software renewals and insurance premiums cluster in January, causing a temporary expense spike.', period: 'January', impact: 'Low - predictable and budgeted' },
    ],
    recommendations: [
      'Allocate additional working capital reserves for the Q3 revenue dip to maintain operational continuity.',
      'Negotiate multi-year software licensing agreements to spread January expense spikes across quarters.',
      'Increase marketing spend in Q2 to capture momentum heading into the Q3 slowdown.',
      'Consider hedging strategies for technology spending given the projected 26.5% increase.',
      'Review travel policy to formalize the decreasing trend and reallocate savings to digital engagement tools.',
    ],
    summary: 'The 12-month forecast projects moderate growth of 12.4% with high confidence. Key risk areas include the Q3 seasonal dip and rising technology costs. Revenue is expected to reach $18.05M annually, up from $16.1M.',
  },
  report: {
    report_title: 'Q4 2025 Financial Analysis Report - Comprehensive Review',
    generated_date: '2026-02-18',
    executive_summary: 'This comprehensive analysis of Q4 2025 financial data reveals a generally healthy financial position with several areas requiring attention. Data quality is strong at 94.2%, with 23 anomalies detected including 3 critical items. The 12-month forecast projects 12.4% growth with moderate seasonal risks.',
    data_quality_section: '## Data Quality Assessment\n\nThe raw dataset of 15,842 transactions was cleaned to produce 15,210 high-quality records. Key cleaning operations included removing 387 duplicate entries, handling 245 missing values through median imputation, and standardizing currency and date formats. The final data quality score of **94.2%** exceeds the target threshold of 90%.\n\n### Key Metrics\n- **Records processed:** 15,842 raw -> 15,210 clean\n- **Duplicates removed:** 387 (2.4% of total)\n- **Missing values handled:** 245 (1.5% of total)\n- **Quality score:** 94.2%',
    anomaly_analysis_section: '## Anomaly Analysis\n\nOf 15,210 transactions analyzed, 23 anomalies were flagged across three severity levels:\n\n### Critical (3 items)\n- **Unauthorized vendor payment** of $245,000 to Acme Corp with no matching PO\n- **Duplicate wire transfer** of $78,500 to XYZ Ltd\n- **After-hours payroll batch** of $892,000 processed on a Sunday night\n\n### Warning (8 items)\nNotable patterns include a 280% spike in travel expenses and round-number consulting payments suggesting estimated billing.\n\n### Informational (12 items)\nMinor deviations within expected variance ranges, logged for trend monitoring.',
    forecast_insights_section: '## Forecast Insights\n\nThe 12-month revenue forecast projects growth from $16.1M to $18.05M (12.4% increase). Key drivers include:\n\n- **Q4 2026 peak:** Projected $5.1M driven by contract renewals\n- **Q3 2026 dip:** Expected 10% decline due to seasonal patterns\n- **Technology costs:** Rising 26.5% requiring budget reallocation\n\nConfidence levels range from Medium to High across forecast periods.',
    key_findings: [
      'Data quality score of 94.2% indicates reliable source data with minimal cleansing required.',
      '3 critical anomalies detected requiring immediate investigation, totaling $1.22M in questionable transactions.',
      'Projected 12.4% annual revenue growth with strong Q4 performance expected.',
      'Technology spending projected to increase 26.5%, the highest growth category.',
      'Travel expenses showing natural decline of 15.3%, reflecting shift to remote engagement.',
      'Seasonal revenue pattern confirms Q3 dip and Q4 surge, enabling proactive cash management.',
    ],
    recommendations: [
      'Immediately investigate the 3 critical anomalies, prioritizing the potential duplicate wire transfer of $78,500.',
      'Implement automated duplicate detection rules to prevent future duplicate payments.',
      'Establish a quarterly anomaly review process to catch warning-level issues before they escalate.',
      'Allocate Q3 working capital reserves based on the projected 10-15% revenue dip.',
      'Negotiate technology vendor contracts to manage the projected 26.5% cost increase.',
      'Formalize the travel expense reduction through updated remote-first engagement policies.',
    ],
    conclusion: 'The Q4 2025 financial analysis reveals a fundamentally sound financial position with specific areas requiring attention. The combination of strong data quality, manageable anomaly counts, and positive growth projections supports continued operational confidence. Immediate action on the 3 critical anomalies is recommended to mitigate potential financial risk.',
    overall_risk_level: 'Medium',
    analysis_confidence: 'High (87%)',
  },
}

// ────────────────────── Utility Functions ──────────────────────

function parseAgentResponse(result: AIAgentResponse): AnalysisResult | null {
  if (!result.success || !result.response) return null

  let data = result.response.result as unknown

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      const jsonMatch = (data as string).match(/```json\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[1])
        } catch {
          return null
        }
      } else {
        return null
      }
    }
  }

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return null
    }
  }

  return data as AnalysisResult
}

function formatCurrency(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return '$0'
  if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`
  return `$${value.toFixed(2)}`
}

function formatNumber(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return '0'
  return value.toLocaleString()
}

function formatPercent(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return '0%'
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`
}

function getStorageKey(): string {
  return 'finsight_analysis_history'
}

function loadHistory(): AnalysisHistoryItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(getStorageKey())
    if (!raw) return []
    return JSON.parse(raw) as AnalysisHistoryItem[]
  } catch {
    return []
  }
}

function saveHistory(history: AnalysisHistoryItem[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(history))
  } catch { /* ignore quota errors */ }
}

// ────────────────────── Markdown Renderer ──────────────────────

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string | undefined | null): React.ReactNode {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm leading-tight">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm leading-tight">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-tight">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ────────────────────── ErrorBoundary ──────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f3f4f7] text-[#1f2937]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[#6b7280] mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-[#2563eb] text-white rounded-sm text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ────────────────────── Sub-Components ──────────────────────

function SeverityBadge({ severity }: { severity: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-red-100 text-red-700"><RiErrorWarningLine className="w-3 h-3" />Critical</span>
  if (s === 'warning') return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-amber-100 text-amber-700"><RiAlertLine className="w-3 h-3" />Warning</span>
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-blue-100 text-blue-700"><RiInformationLine className="w-3 h-3" />Info</span>
}

function TrendIcon({ direction }: { direction: string | undefined | null }) {
  const d = (direction ?? '').toLowerCase()
  if (d === 'upward' || d === 'increasing' || d === 'up') return <RiArrowUpLine className="w-4 h-4 text-green-600" />
  if (d === 'downward' || d === 'decreasing' || d === 'down') return <RiArrowDownLine className="w-4 h-4 text-red-600" />
  return <RiArrowRightSLine className="w-4 h-4 text-gray-500" />
}

function MetricCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white border border-[#dde1e8] rounded-sm p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-[#6b7280] uppercase tracking-wide">{label}</span>
        <span className={`w-8 h-8 flex items-center justify-center rounded-sm ${color}`}>{icon}</span>
      </div>
      <div className="text-xl font-semibold text-[#1f2937] leading-tight">{value}</div>
    </div>
  )
}

function ProgressStepper({ currentStep, steps }: { currentStep: number; steps: string[] }) {
  return (
    <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <RiLoader4Line className="w-4 h-4 animate-spin text-[#2563eb]" />
        <span className="text-sm font-medium text-[#1f2937]">Analyzing your data...</span>
      </div>
      <div className="space-y-2">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-2">
            {idx < currentStep ? (
              <RiCheckboxCircleLine className="w-4 h-4 text-green-600 flex-shrink-0" />
            ) : idx === currentStep ? (
              <RiLoader4Line className="w-4 h-4 animate-spin text-[#2563eb] flex-shrink-0" />
            ) : (
              <div className="w-4 h-4 rounded-full border border-[#dde1e8] flex-shrink-0" />
            )}
            <span className={`text-sm ${idx <= currentStep ? 'text-[#1f2937] font-medium' : 'text-[#6b7280]'}`}>{step}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 w-full bg-[#e2e4e8] rounded-full h-1.5">
        <div className="bg-[#2563eb] h-1.5 rounded-full transition-all duration-500" style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} />
      </div>
    </div>
  )
}

// ────────────────────── Dashboard Screen ──────────────────────

function DashboardScreen({
  onAnalysisComplete,
  history,
  onViewResult,
  sampleDataOn,
}: {
  onAnalysisComplete: (result: AnalysisResult, fileName: string, moduleOutputs?: unknown) => void
  history: AnalysisHistoryItem[]
  onViewResult: (item: AnalysisHistoryItem) => void
  sampleDataOn: boolean
}) {
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sensitivity, setSensitivity] = useState<'low' | 'medium' | 'high'>('medium')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) setFile(droppedFile)
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (sampleDataOn) {
      onAnalysisComplete(SAMPLE_DATA, SAMPLE_DATA.file_name)
      return
    }
    if (!file) {
      setError('Please upload a file first.')
      return
    }
    setError('')
    setSuccessMsg('')
    setLoading(true)
    setProgressStep(0)

    intervalRef.current = setInterval(() => {
      setProgressStep(prev => {
        if (prev < ANALYSIS_STEPS.length - 1) return prev + 1
        return prev
      })
    }, 4000)

    try {
      const uploadResult = await uploadFiles(file)
      if (!uploadResult.success) {
        setError(`Upload failed: ${uploadResult.error ?? uploadResult.message ?? 'Unknown error'}`)
        setLoading(false)
        if (intervalRef.current) clearInterval(intervalRef.current)
        return
      }

      setProgressStep(1)

      const message = `Analyze the uploaded financial data file "${file.name}". Analysis parameters: Date range: ${dateFrom || 'all'} to ${dateTo || 'all'}, Anomaly sensitivity: ${sensitivity}, Category filter: ${categoryFilter || 'all categories'}. Please clean the data, detect anomalies, generate forecasts, and compile a comprehensive report.`

      const result = await callAIAgent(message, ANALYSIS_COORDINATOR_ID, {
        assets: uploadResult.asset_ids,
      })

      if (intervalRef.current) clearInterval(intervalRef.current)
      setProgressStep(ANALYSIS_STEPS.length - 1)

      const analysisData = parseAgentResponse(result)
      if (analysisData) {
        setSuccessMsg('Analysis completed successfully!')
        onAnalysisComplete(analysisData, file.name, result.module_outputs)
      } else {
        setError('Failed to parse analysis results. The agent response may not be in the expected format.')
      }
    } catch (err) {
      setError(`Analysis error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [file, dateFrom, dateTo, sensitivity, categoryFilter, sampleDataOn, onAnalysisComplete])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Left: Upload + Params */}
      <div className="lg:col-span-3 space-y-4">
        {/* Upload Dropzone */}
        <div className="bg-white border border-[#dde1e8] rounded-sm">
          <div className="px-4 py-3 border-b border-[#dde1e8]">
            <h2 className="text-sm font-semibold text-[#1f2937] flex items-center gap-2"><RiUploadCloud2Line className="w-4 h-4 text-[#2563eb]" />Upload Financial Data</h2>
          </div>
          <div className="p-4">
            <div
              className={`border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors ${dragOver ? 'border-[#2563eb] bg-blue-50' : 'border-[#dde1e8] hover:border-[#2563eb]'}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => { if (e.target.files?.[0]) setFile(e.target.files[0]) }} />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <RiFileTextLine className="w-8 h-8 text-[#2563eb]" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-[#1f2937]">{file.name}</div>
                    <div className="text-xs text-[#6b7280]">{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null) }} className="ml-2 p-1 text-[#6b7280] hover:text-red-600">
                    <RiCloseLine className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <RiUploadCloud2Line className="w-10 h-10 mx-auto text-[#6b7280] mb-2" />
                  <p className="text-sm text-[#6b7280]">Drag and drop your CSV or Excel file here, or click to browse</p>
                  <p className="text-xs text-[#6b7280] mt-1">Supports .csv, .xlsx, .xls</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Analysis Parameters */}
        <div className="bg-white border border-[#dde1e8] rounded-sm">
          <div className="px-4 py-3 border-b border-[#dde1e8]">
            <h2 className="text-sm font-semibold text-[#1f2937] flex items-center gap-2"><RiSettings4Line className="w-4 h-4 text-[#2563eb]" />Analysis Parameters</h2>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6b7280] mb-1">Date From</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full border border-[#dde1e8] rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-[#2563eb]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6b7280] mb-1">Date To</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full border border-[#dde1e8] rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-[#2563eb]" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b7280] mb-1">Anomaly Sensitivity</label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as const).map(level => (
                  <button key={level} onClick={() => setSensitivity(level)} className={`flex-1 px-3 py-1.5 text-sm rounded-sm border transition-colors ${sensitivity === level ? 'bg-[#2563eb] text-white border-[#2563eb]' : 'border-[#dde1e8] text-[#1f2937] hover:border-[#2563eb]'}`}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b7280] mb-1">Category Filter (optional)</label>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-full border border-[#dde1e8] rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-[#2563eb] bg-white">
                <option value="">All Categories</option>
                <option value="Payroll">Payroll</option>
                <option value="Vendor Payments">Vendor Payments</option>
                <option value="Travel & Entertainment">Travel & Entertainment</option>
                <option value="Software Licenses">Software Licenses</option>
                <option value="Wire Transfers">Wire Transfers</option>
                <option value="Consulting Fees">Consulting Fees</option>
              </select>
            </div>
          </div>
        </div>

        {/* Analyze Button */}
        <button onClick={handleAnalyze} disabled={loading || (!file && !sampleDataOn)} className="w-full py-2.5 bg-[#2563eb] text-white rounded-sm text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
          {loading ? <><RiLoader4Line className="w-4 h-4 animate-spin" />Analyzing...</> : <><RiSparklingLine className="w-4 h-4" />Analyze Data</>}
        </button>

        {/* Progress */}
        {loading && <ProgressStepper currentStep={progressStep} steps={ANALYSIS_STEPS} />}

        {/* Error / Success */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-sm p-3 flex items-start gap-2">
            <RiErrorWarningLine className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-sm p-3 flex items-start gap-2">
            <RiCheckboxCircleLine className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">{successMsg}</p>
          </div>
        )}
      </div>

      {/* Right: Recent History */}
      <div className="lg:col-span-2">
        <div className="bg-white border border-[#dde1e8] rounded-sm">
          <div className="px-4 py-3 border-b border-[#dde1e8]">
            <h2 className="text-sm font-semibold text-[#1f2937] flex items-center gap-2"><RiHistoryLine className="w-4 h-4 text-[#2563eb]" />Recent Analyses</h2>
          </div>
          <div className="divide-y divide-[#dde1e8] max-h-[480px] overflow-y-auto">
            {history.length === 0 ? (
              <div className="p-6 text-center text-[#6b7280]">
                <RiFileChartLine className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No analyses yet</p>
                <p className="text-xs mt-1">Upload a file to get started</p>
              </div>
            ) : (
              history.slice(0, 10).map(item => (
                <div key={item.id} className="px-4 py-3 hover:bg-[#f3f4f7] cursor-pointer transition-colors" onClick={() => onViewResult(item)}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1f2937] truncate">{item.fileName}</div>
                      <div className="text-xs text-[#6b7280] mt-0.5">{item.date}</div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-sm text-xs font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.status === 'completed' ? 'Done' : 'Failed'}
                      </span>
                      <RiEyeLine className="w-4 h-4 text-[#6b7280]" />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-[#6b7280]">{formatNumber(item.recordsAnalyzed)} records</span>
                    <span className="text-xs text-[#6b7280]">{item.anomaliesCount} anomalies</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ────────────────────── Analysis Results Screen ──────────────────────

function AnalysisResultsScreen({ data, moduleOutputs }: { data: AnalysisResult; moduleOutputs?: { artifact_files?: { file_url: string }[] } }) {
  const [activeTab, setActiveTab] = useState<'quality' | 'anomalies' | 'forecasts' | 'report'>('quality')
  const [severityFilter, setSeverityFilter] = useState<string>('all')
  const [expandedAnomaly, setExpandedAnomaly] = useState<string | null>(null)
  const [sortField, setSortField] = useState<'severity_score' | 'amount' | 'transaction_date'>('severity_score')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const dc = data?.data_cleaning
  const ad = data?.anomaly_detection
  const fc = data?.forecasting
  const rpt = data?.report

  const anomalies = useMemo(() => {
    let list = Array.isArray(ad?.anomalies) ? [...ad.anomalies] : []
    if (severityFilter !== 'all') {
      list = list.filter(a => (a.severity ?? '').toLowerCase() === severityFilter)
    }
    list.sort((a, b) => {
      const aVal = sortField === 'amount' ? (a.amount ?? 0) : sortField === 'severity_score' ? (a.severity_score ?? 0) : (a.transaction_date ?? '')
      const bVal = sortField === 'amount' ? (b.amount ?? 0) : sortField === 'severity_score' ? (b.severity_score ?? 0) : (b.transaction_date ?? '')
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      }
      return sortDir === 'asc' ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal))
    })
    return list
  }, [ad?.anomalies, severityFilter, sortField, sortDir])

  const pdfUrl = useMemo(() => {
    const files = Array.isArray(moduleOutputs?.artifact_files) ? moduleOutputs.artifact_files : []
    return files[0]?.file_url ?? ''
  }, [moduleOutputs])

  const tabs = [
    { key: 'quality' as const, label: 'Data Quality', icon: <RiShieldCheckLine className="w-4 h-4" /> },
    { key: 'anomalies' as const, label: 'Anomalies', icon: <RiAlertLine className="w-4 h-4" /> },
    { key: 'forecasts' as const, label: 'Forecasts', icon: <RiLineChartLine className="w-4 h-4" /> },
    { key: 'report' as const, label: 'Full Report', icon: <RiFileTextLine className="w-4 h-4" /> },
  ]

  const handleSort = (field: 'severity_score' | 'amount' | 'transaction_date') => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-4">
      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Records Processed" value={formatNumber(dc?.total_records_clean)} icon={<RiDatabase2Line className="w-4 h-4 text-blue-600" />} color="bg-blue-50" />
        <MetricCard label="Anomalies Found" value={formatNumber(ad?.total_anomalies_found)} icon={<RiAlertLine className="w-4 h-4 text-amber-600" />} color="bg-amber-50" />
        <MetricCard label="Data Quality" value={`${dc?.data_quality_score ?? 0}%`} icon={<RiShieldCheckLine className="w-4 h-4 text-green-600" />} color="bg-green-50" />
        <MetricCard label="Forecast Confidence" value={fc?.forecast_confidence ?? 'N/A'} icon={<RiLineChartLine className="w-4 h-4 text-purple-600" />} color="bg-purple-50" />
      </div>

      {/* Tabs */}
      <div className="bg-white border border-[#dde1e8] rounded-sm">
        <div className="flex border-b border-[#dde1e8] overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.key ? 'border-[#2563eb] text-[#2563eb]' : 'border-transparent text-[#6b7280] hover:text-[#1f2937]'}`}>
              {tab.icon}{tab.label}
              {tab.key === 'anomalies' && (ad?.total_anomalies_found ?? 0) > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{ad?.total_anomalies_found}</span>
              )}
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* ──── Data Quality Tab ──── */}
          {activeTab === 'quality' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3 bg-[#f3f4f7] rounded-sm">
                  <div className="text-xs text-[#6b7280]">Raw Records</div>
                  <div className="text-lg font-semibold text-[#1f2937]">{formatNumber(dc?.total_records_raw)}</div>
                </div>
                <div className="p-3 bg-[#f3f4f7] rounded-sm">
                  <div className="text-xs text-[#6b7280]">Clean Records</div>
                  <div className="text-lg font-semibold text-[#1f2937]">{formatNumber(dc?.total_records_clean)}</div>
                </div>
                <div className="p-3 bg-[#f3f4f7] rounded-sm">
                  <div className="text-xs text-[#6b7280]">Duplicates Removed</div>
                  <div className="text-lg font-semibold text-red-600">{formatNumber(dc?.duplicates_removed)}</div>
                </div>
                <div className="p-3 bg-[#f3f4f7] rounded-sm">
                  <div className="text-xs text-[#6b7280]">Missing Values Handled</div>
                  <div className="text-lg font-semibold text-amber-600">{formatNumber(dc?.missing_values_handled)}</div>
                </div>
              </div>

              {/* Cleaning Log Table */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Transformation Log</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#f3f4f7]">
                        <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Field</th>
                        <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Issue</th>
                        <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Action</th>
                        <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dde1e8]">
                      {Array.isArray(dc?.cleaning_log) && dc.cleaning_log.map((entry, idx) => (
                        <tr key={idx} className="hover:bg-[#f3f4f7]">
                          <td className="px-3 py-2 font-medium text-[#1f2937]">{entry?.field ?? ''}</td>
                          <td className="px-3 py-2 text-[#6b7280]">{entry?.issue ?? ''}</td>
                          <td className="px-3 py-2 text-[#6b7280]">{entry?.action ?? ''}</td>
                          <td className="px-3 py-2 text-right text-[#1f2937]">{formatNumber(entry?.count)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Clean Data Summary */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Summary</h3>
                <div className="bg-[#f3f4f7] rounded-sm p-3">
                  {renderMarkdown(dc?.clean_data_summary)}
                </div>
              </div>
            </div>
          )}

          {/* ──── Anomalies Tab ──── */}
          {activeTab === 'anomalies' && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-red-50 rounded-sm text-center">
                  <div className="text-xs text-red-600 font-medium">Critical</div>
                  <div className="text-xl font-semibold text-red-700">{ad?.critical_count ?? 0}</div>
                </div>
                <div className="p-3 bg-amber-50 rounded-sm text-center">
                  <div className="text-xs text-amber-600 font-medium">Warning</div>
                  <div className="text-xl font-semibold text-amber-700">{ad?.warning_count ?? 0}</div>
                </div>
                <div className="p-3 bg-blue-50 rounded-sm text-center">
                  <div className="text-xs text-blue-600 font-medium">Info</div>
                  <div className="text-xl font-semibold text-blue-700">{ad?.info_count ?? 0}</div>
                </div>
              </div>

              {/* Filter */}
              <div className="flex items-center gap-2">
                <RiFilterLine className="w-4 h-4 text-[#6b7280]" />
                <span className="text-xs text-[#6b7280]">Filter:</span>
                {['all', 'critical', 'warning', 'info'].map(level => (
                  <button key={level} onClick={() => setSeverityFilter(level)} className={`px-2 py-1 text-xs rounded-sm border transition-colors ${severityFilter === level ? 'bg-[#2563eb] text-white border-[#2563eb]' : 'border-[#dde1e8] text-[#6b7280] hover:border-[#2563eb]'}`}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>

              {/* Anomalies Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#f3f4f7]">
                      <th className="text-left px-3 py-2 font-medium text-[#6b7280] cursor-pointer" onClick={() => handleSort('transaction_date')}>
                        <span className="flex items-center gap-1">Date {sortField === 'transaction_date' && (sortDir === 'asc' ? <RiArrowUpSLine className="w-3 h-3" /> : <RiArrowDownSLine className="w-3 h-3" />)}</span>
                      </th>
                      <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Description</th>
                      <th className="text-right px-3 py-2 font-medium text-[#6b7280] cursor-pointer" onClick={() => handleSort('amount')}>
                        <span className="flex items-center justify-end gap-1">Amount {sortField === 'amount' && (sortDir === 'asc' ? <RiArrowUpSLine className="w-3 h-3" /> : <RiArrowDownSLine className="w-3 h-3" />)}</span>
                      </th>
                      <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Category</th>
                      <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Type</th>
                      <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Severity</th>
                      <th className="text-right px-3 py-2 font-medium text-[#6b7280] cursor-pointer" onClick={() => handleSort('severity_score')}>
                        <span className="flex items-center justify-end gap-1">Score {sortField === 'severity_score' && (sortDir === 'asc' ? <RiArrowUpSLine className="w-3 h-3" /> : <RiArrowDownSLine className="w-3 h-3" />)}</span>
                      </th>
                      <th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dde1e8]">
                    {anomalies.length === 0 && (
                      <tr><td colSpan={8} className="px-3 py-6 text-center text-[#6b7280]">No anomalies matching the filter</td></tr>
                    )}
                    {anomalies.map(a => (
                      <React.Fragment key={a?.id ?? Math.random()}>
                        <tr className="hover:bg-[#f3f4f7] cursor-pointer" onClick={() => setExpandedAnomaly(expandedAnomaly === a?.id ? null : a?.id ?? null)}>
                          <td className="px-3 py-2 text-[#1f2937] whitespace-nowrap">{a?.transaction_date ?? ''}</td>
                          <td className="px-3 py-2 text-[#1f2937] max-w-[200px] truncate">{a?.description ?? ''}</td>
                          <td className="px-3 py-2 text-right font-medium text-[#1f2937]">{formatCurrency(a?.amount)}</td>
                          <td className="px-3 py-2 text-[#6b7280]">{a?.category ?? ''}</td>
                          <td className="px-3 py-2 text-[#6b7280] text-xs">{a?.anomaly_type ?? ''}</td>
                          <td className="px-3 py-2"><SeverityBadge severity={a?.severity ?? 'info'} /></td>
                          <td className="px-3 py-2 text-right font-medium text-[#1f2937]">{a?.severity_score?.toFixed(1) ?? '0'}</td>
                          <td className="px-3 py-2">
                            {expandedAnomaly === a?.id ? <RiArrowUpSLine className="w-4 h-4 text-[#6b7280]" /> : <RiArrowDownSLine className="w-4 h-4 text-[#6b7280]" />}
                          </td>
                        </tr>
                        {expandedAnomaly === a?.id && (
                          <tr>
                            <td colSpan={8} className="px-3 py-3 bg-[#f3f4f7]">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <div className="text-xs font-medium text-[#6b7280] mb-1">Explanation</div>
                                  <p className="text-sm text-[#1f2937]">{a?.explanation ?? ''}</p>
                                </div>
                                <div>
                                  <div className="text-xs font-medium text-[#6b7280] mb-1">Recommendation</div>
                                  <p className="text-sm text-[#1f2937]">{a?.recommendation ?? ''}</p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Anomaly Summary */}
              {ad?.summary && (
                <div className="bg-[#f3f4f7] rounded-sm p-3">
                  <h3 className="text-sm font-semibold text-[#1f2937] mb-1">Summary</h3>
                  {renderMarkdown(ad.summary)}
                </div>
              )}
            </div>
          )}

          {/* ──── Forecasts Tab ──── */}
          {activeTab === 'forecasts' && (
            <div className="space-y-4">
              {/* Overall Trend */}
              <div className="bg-[#f3f4f7] rounded-sm p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-sm bg-white flex items-center justify-center border border-[#dde1e8]">
                  <TrendIcon direction={fc?.trend_direction} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#1f2937] mb-0.5">Overall Trend: {fc?.trend_direction ?? 'N/A'}</div>
                  <div className="text-xs text-[#6b7280]">Forecast Period: {fc?.forecast_period ?? 'N/A'}</div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-semibold ${(fc?.growth_rate_percentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(fc?.growth_rate_percentage)}</div>
                  <div className="text-xs text-[#6b7280]">Growth Rate</div>
                </div>
              </div>

              {/* Trend description */}
              {fc?.overall_trend && (
                <div className="bg-white border border-[#dde1e8] rounded-sm p-3">
                  <p className="text-sm text-[#1f2937]">{fc.overall_trend}</p>
                </div>
              )}

              {/* Revenue Forecasts */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiBarChartLine className="w-4 h-4 text-[#2563eb]" />Revenue Forecasts</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {Array.isArray(fc?.revenue_forecasts) && fc.revenue_forecasts.map((rf, idx) => (
                    <div key={idx} className="bg-white border border-[#dde1e8] rounded-sm p-3">
                      <div className="text-xs text-[#6b7280] font-medium">{rf?.period ?? ''}</div>
                      <div className="text-lg font-semibold text-[#1f2937] mt-1">{formatCurrency(rf?.projected_value)}</div>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className={`text-xs font-medium ${(rf?.change_percentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(rf?.change_percentage)}</span>
                        <span className={`px-1.5 py-0.5 text-xs rounded-sm ${(rf?.confidence ?? '').toLowerCase() === 'high' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{rf?.confidence ?? ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spending Projections */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiLineChartLine className="w-4 h-4 text-[#8b5cf6]" />Spending Projections</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#f3f4f7]">
                        <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Category</th>
                        <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Current Avg</th>
                        <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Projected Avg</th>
                        <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Change</th>
                        <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dde1e8]">
                      {Array.isArray(fc?.spending_projections) && fc.spending_projections.map((sp, idx) => (
                        <tr key={idx} className="hover:bg-[#f3f4f7]">
                          <td className="px-3 py-2 font-medium text-[#1f2937]">{sp?.category ?? ''}</td>
                          <td className="px-3 py-2 text-right text-[#6b7280]">{formatCurrency(sp?.current_average)}</td>
                          <td className="px-3 py-2 text-right text-[#1f2937]">{formatCurrency(sp?.projected_average)}</td>
                          <td className={`px-3 py-2 text-right font-medium ${(sp?.change_percentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(sp?.change_percentage)}</td>
                          <td className="px-3 py-2"><span className="flex items-center gap-1 text-[#6b7280] text-xs"><TrendIcon direction={sp?.trend} />{sp?.trend ?? ''}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Seasonal Patterns */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiCalendarLine className="w-4 h-4 text-[#d97706]" />Seasonal Patterns</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {Array.isArray(fc?.seasonal_patterns) && fc.seasonal_patterns.map((sp, idx) => (
                    <div key={idx} className="bg-white border border-[#dde1e8] rounded-sm p-3">
                      <div className="text-sm font-medium text-[#1f2937] mb-1">{sp?.pattern_name ?? ''}</div>
                      <div className="text-xs text-[#6b7280] mb-1.5">{sp?.description ?? ''}</div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#6b7280]">{sp?.period ?? ''}</span>
                        <span className={`px-1.5 py-0.5 rounded-sm ${(sp?.impact ?? '').toLowerCase().includes('high') ? 'bg-red-100 text-red-700' : (sp?.impact ?? '').toLowerCase().includes('medium') ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{sp?.impact ?? ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Recommendations</h3>
                <div className="space-y-2">
                  {Array.isArray(fc?.recommendations) && fc.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-[#f3f4f7] rounded-sm p-3">
                      <RiCheckLine className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-[#1f2937]">{rec ?? ''}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Forecasting Summary */}
              {fc?.summary && (
                <div className="bg-[#f3f4f7] rounded-sm p-3">
                  <h3 className="text-sm font-semibold text-[#1f2937] mb-1">Summary</h3>
                  {renderMarkdown(fc.summary)}
                </div>
              )}
            </div>
          )}

          {/* ──── Full Report Tab ──── */}
          {activeTab === 'report' && (
            <div className="space-y-4">
              {/* Report Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-[#1f2937]">{rpt?.report_title ?? 'Financial Analysis Report'}</h2>
                  <p className="text-xs text-[#6b7280] mt-0.5">Generated: {rpt?.generated_date ?? data?.analysis_date ?? ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-sm text-xs font-medium ${(rpt?.overall_risk_level ?? '').toLowerCase() === 'high' ? 'bg-red-100 text-red-700' : (rpt?.overall_risk_level ?? '').toLowerCase() === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                    Risk: {rpt?.overall_risk_level ?? 'N/A'}
                  </span>
                  <span className="px-2 py-1 rounded-sm text-xs font-medium bg-blue-100 text-blue-700">
                    Confidence: {rpt?.analysis_confidence ?? 'N/A'}
                  </span>
                  {pdfUrl && (
                    <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-3 py-1.5 bg-[#2563eb] text-white rounded-sm text-xs font-medium hover:bg-blue-700 transition-colors">
                      <RiFileDownloadLine className="w-3.5 h-3.5" />Download PDF
                    </a>
                  )}
                </div>
              </div>

              {/* Executive Summary */}
              <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
                <h3 className="text-sm font-semibold text-blue-800 mb-2">Executive Summary</h3>
                {renderMarkdown(rpt?.executive_summary)}
              </div>

              {/* Data Quality Section */}
              <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiShieldCheckLine className="w-4 h-4 text-green-600" />Data Quality Assessment</h3>
                {renderMarkdown(rpt?.data_quality_section)}
              </div>

              {/* Anomaly Analysis Section */}
              <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiAlertLine className="w-4 h-4 text-amber-600" />Anomaly Analysis</h3>
                {renderMarkdown(rpt?.anomaly_analysis_section)}
              </div>

              {/* Forecast Insights Section */}
              <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2 flex items-center gap-1.5"><RiLineChartLine className="w-4 h-4 text-purple-600" />Forecast Insights</h3>
                {renderMarkdown(rpt?.forecast_insights_section)}
              </div>

              {/* Key Findings */}
              <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Key Findings</h3>
                <div className="space-y-2">
                  {Array.isArray(rpt?.key_findings) && rpt.key_findings.map((finding, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 bg-amber-50 rounded-sm">
                      <RiSparklingLine className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-[#1f2937]">{finding ?? ''}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-white border border-[#dde1e8] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Recommendations</h3>
                <div className="space-y-2">
                  {Array.isArray(rpt?.recommendations) && rpt.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 bg-green-50 rounded-sm">
                      <RiCheckboxCircleLine className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-[#1f2937]">{rec ?? ''}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conclusion */}
              <div className="bg-[#f3f4f7] rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#1f2937] mb-2">Conclusion</h3>
                {renderMarkdown(rpt?.conclusion)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ────────────────────── History Screen ──────────────────────

function HistoryScreen({ history, onView, onDelete }: { history: AnalysisHistoryItem[]; onView: (item: AnalysisHistoryItem) => void; onDelete: (id: string) => void }) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return history
    const q = search.toLowerCase()
    return history.filter(h => (h.fileName ?? '').toLowerCase().includes(q))
  }, [history, search])

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#dde1e8] rounded-sm">
        <div className="px-4 py-3 border-b border-[#dde1e8] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#1f2937] flex items-center gap-2"><RiHistoryLine className="w-4 h-4 text-[#2563eb]" />Analysis History</h2>
          <span className="text-xs text-[#6b7280]">{history.length} total</span>
        </div>
        <div className="p-4">
          {/* Search */}
          <div className="relative mb-4">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
            <input type="text" placeholder="Search by file name..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-[#dde1e8] rounded-sm text-sm focus:outline-none focus:border-[#2563eb]" />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f3f4f7]">
                  <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Date</th>
                  <th className="text-left px-3 py-2 font-medium text-[#6b7280]">File Name</th>
                  <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Records</th>
                  <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Anomalies</th>
                  <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Quality</th>
                  <th className="text-left px-3 py-2 font-medium text-[#6b7280]">Status</th>
                  <th className="text-right px-3 py-2 font-medium text-[#6b7280]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dde1e8]">
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-[#6b7280]">{search ? 'No matching analyses found' : 'No analysis history yet'}</td></tr>
                )}
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-[#f3f4f7]">
                    <td className="px-3 py-2 text-[#6b7280] whitespace-nowrap">{item.date}</td>
                    <td className="px-3 py-2 font-medium text-[#1f2937] max-w-[200px] truncate">{item.fileName}</td>
                    <td className="px-3 py-2 text-right text-[#1f2937]">{formatNumber(item.recordsAnalyzed)}</td>
                    <td className="px-3 py-2 text-right text-[#1f2937]">{item.anomaliesCount}</td>
                    <td className="px-3 py-2 text-right text-[#1f2937]">{item.dataQualityScore?.toFixed(1) ?? 'N/A'}%</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded-sm text-xs font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.status === 'completed' ? 'Completed' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => onView(item)} className="p-1.5 text-[#2563eb] hover:bg-blue-50 rounded-sm" title="View results">
                          <RiEyeLine className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDelete(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-sm" title="Delete">
                          <RiDeleteBinLine className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

// ────────────────────── Settings Screen ──────────────────────

function SettingsScreen({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <div className="space-y-4">
      {/* Agent Info */}
      <div className="bg-white border border-[#dde1e8] rounded-sm">
        <div className="px-4 py-3 border-b border-[#dde1e8]">
          <h2 className="text-sm font-semibold text-[#1f2937] flex items-center gap-2"><RiPulseLine className="w-4 h-4 text-[#2563eb]" />Agent Status</h2>
        </div>
        <div className="divide-y divide-[#dde1e8]">
          {AGENTS.map(agent => (
            <div key={agent.id} className="px-4 py-3 flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[#1f2937] flex items-center gap-1.5">
                  {agent.name}
                  {agent.primary && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-sm">Primary</span>}
                </div>
                <div className="text-xs text-[#6b7280]">{agent.role}</div>
              </div>
              <div className="text-xs text-[#6b7280] font-mono">{agent.id.slice(0, 8)}...</div>
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="bg-white border border-[#dde1e8] rounded-sm">
        <div className="px-4 py-3 border-b border-[#dde1e8]">
          <h2 className="text-sm font-semibold text-[#1f2937]">About FinSight</h2>
        </div>
        <div className="p-4">
          <p className="text-sm text-[#6b7280] leading-relaxed">
            FinSight Financial Data Analyzer uses a multi-agent architecture to provide comprehensive financial data analysis. Upload your transaction data to receive automated data cleaning, anomaly detection, trend forecasting, and a detailed narrative report.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="p-2 bg-[#f3f4f7] rounded-sm">
              <div className="text-xs text-[#6b7280]">Agents</div>
              <div className="text-sm font-medium text-[#1f2937]">5 specialized</div>
            </div>
            <div className="p-2 bg-[#f3f4f7] rounded-sm">
              <div className="text-xs text-[#6b7280]">Architecture</div>
              <div className="text-sm font-medium text-[#1f2937]">Manager + Sub-agents</div>
            </div>
            <div className="p-2 bg-[#f3f4f7] rounded-sm">
              <div className="text-xs text-[#6b7280]">Supported Formats</div>
              <div className="text-sm font-medium text-[#1f2937]">CSV, XLSX, XLS</div>
            </div>
            <div className="p-2 bg-[#f3f4f7] rounded-sm">
              <div className="text-xs text-[#6b7280]">Output</div>
              <div className="text-sm font-medium text-[#1f2937]">JSON + PDF Report</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ────────────────────── Main Page ──────────────────────

export default function Page() {
  const [screen, setScreen] = useState<'dashboard' | 'results' | 'history' | 'settings'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([])
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [currentModuleOutputs, setCurrentModuleOutputs] = useState<{ artifact_files?: { file_url: string }[] } | undefined>(undefined)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load history from localStorage
  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  const handleAnalysisComplete = useCallback((result: AnalysisResult, fileName: string, moduleOutputs?: unknown) => {
    setCurrentResult(result)
    setCurrentModuleOutputs(moduleOutputs as { artifact_files?: { file_url: string }[] } | undefined)
    setActiveAgentId(null)

    const historyItem: AnalysisHistoryItem = {
      id: result?.analysis_id ?? `FIN-${Date.now()}`,
      date: result?.analysis_date ? new Date(result.analysis_date).toLocaleDateString() : new Date().toLocaleDateString(),
      fileName: fileName ?? result?.file_name ?? 'unknown',
      recordsAnalyzed: result?.data_cleaning?.total_records_clean ?? 0,
      anomaliesCount: result?.anomaly_detection?.total_anomalies_found ?? 0,
      dataQualityScore: result?.data_cleaning?.data_quality_score ?? 0,
      status: 'completed',
      result,
      moduleOutputs: moduleOutputs as { artifact_files?: { file_url: string }[] } | undefined,
    }

    setHistory(prev => {
      const updated = [historyItem, ...prev]
      saveHistory(updated)
      return updated
    })

    setScreen('results')
  }, [])

  const handleViewResult = useCallback((item: AnalysisHistoryItem) => {
    setCurrentResult(item.result)
    setCurrentModuleOutputs(item.moduleOutputs)
    setScreen('results')
  }, [])

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory(prev => {
      const updated = prev.filter(h => h.id !== id)
      saveHistory(updated)
      return updated
    })
  }, [])

  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
    { key: 'results' as const, label: 'Results', icon: <RiFileChartLine className="w-5 h-5" />, disabled: !currentResult },
    { key: 'history' as const, label: 'History', icon: <RiHistoryLine className="w-5 h-5" /> },
    { key: 'settings' as const, label: 'Settings', icon: <RiSettings4Line className="w-5 h-5" /> },
  ]

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-[#f3f4f7] text-[#1f2937] font-sans flex">
        {/* Sidebar */}
        <aside className={`flex-shrink-0 bg-white border-r border-[#dde1e8] flex flex-col transition-all duration-200 ${sidebarOpen ? 'w-52' : 'w-14'}`}>
          {/* Logo */}
          <div className="px-3 py-4 border-b border-[#dde1e8] flex items-center gap-2">
            <button onClick={() => setSidebarOpen(prev => !prev)} className="p-1 hover:bg-[#f3f4f7] rounded-sm">
              {sidebarOpen ? <RiArrowLeftSLine className="w-5 h-5 text-[#6b7280]" /> : <RiMenuLine className="w-5 h-5 text-[#6b7280]" />}
            </button>
            {sidebarOpen && (
              <div className="flex items-center gap-2 overflow-hidden">
                <RiFileChartLine className="w-5 h-5 text-[#2563eb] flex-shrink-0" />
                <span className="text-sm font-semibold text-[#1f2937] whitespace-nowrap">FinSight</span>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 py-2">
            {navItems.map(item => (
              <button
                key={item.key}
                onClick={() => { if (!item.disabled) setScreen(item.key) }}
                disabled={item.disabled}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors ${screen === item.key ? 'bg-blue-50 text-[#2563eb] font-medium border-r-2 border-[#2563eb]' : 'text-[#6b7280] hover:bg-[#f3f4f7] hover:text-[#1f2937]'} ${item.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                title={item.label}
              >
                {item.icon}
                {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Agent Status Indicator at bottom */}
          {sidebarOpen && (
            <div className="px-3 py-3 border-t border-[#dde1e8]">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
                <span className="text-xs text-[#6b7280]">{activeAgentId ? 'Processing...' : 'Ready'}</span>
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {/* Top Bar */}
          <header className="bg-white border-b border-[#dde1e8] px-4 py-3 flex items-center justify-between sticky top-0 z-10">
            <div>
              <h1 className="text-base font-semibold text-[#1f2937]">
                {screen === 'dashboard' && 'Dashboard'}
                {screen === 'results' && 'Analysis Results'}
                {screen === 'history' && 'Analysis History'}
                {screen === 'settings' && 'Settings'}
              </h1>
              <p className="text-xs text-[#6b7280]">
                {screen === 'dashboard' && 'Upload financial data for comprehensive analysis'}
                {screen === 'results' && (currentResult?.file_name ?? 'View analysis details')}
                {screen === 'history' && 'Browse past analyses'}
                {screen === 'settings' && 'Agent configuration and info'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Sample Data Toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-[#6b7280]">Sample Data</span>
                <button onClick={() => setSampleDataOn(prev => !prev)} className="relative">
                  {sampleDataOn ? (
                    <RiToggleFill className="w-8 h-8 text-[#2563eb]" />
                  ) : (
                    <RiToggleLine className="w-8 h-8 text-[#6b7280]" />
                  )}
                </button>
              </label>
            </div>
          </header>

          {/* Content */}
          <div className="p-4">
            {screen === 'dashboard' && (
              <DashboardScreen
                onAnalysisComplete={handleAnalysisComplete}
                history={history}
                onViewResult={handleViewResult}
                sampleDataOn={sampleDataOn}
              />
            )}
            {screen === 'results' && currentResult && (
              <AnalysisResultsScreen data={currentResult} moduleOutputs={currentModuleOutputs} />
            )}
            {screen === 'results' && !currentResult && (
              <div className="text-center py-16">
                <RiFileChartLine className="w-12 h-12 mx-auto mb-3 text-[#6b7280] opacity-40" />
                <p className="text-sm text-[#6b7280]">No analysis results to display</p>
                <button onClick={() => setScreen('dashboard')} className="mt-3 px-4 py-2 bg-[#2563eb] text-white rounded-sm text-sm font-medium hover:bg-blue-700 transition-colors">
                  Go to Dashboard
                </button>
              </div>
            )}
            {screen === 'history' && (
              <HistoryScreen history={history} onView={handleViewResult} onDelete={handleDeleteHistory} />
            )}
            {screen === 'settings' && (
              <SettingsScreen activeAgentId={activeAgentId} />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
