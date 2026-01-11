import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Search, 
  Target, 
  Settings, 
  Shield, 
  Zap, 
  TrendingUp,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Download,
  RefreshCw
} from 'lucide-react'
import WizardStep from './WizardStep'
import PhaseOverview from './PhaseOverview'
import ConversationPanel from './ConversationPanel'
import ResultsPanel from './ResultsPanel'
import { useApi } from '../hooks/useApi'

const phases = [
  {
    id: 'discover',
    title: 'Discover',
    description: 'Current state discovery',
    icon: Search,
    color: 'bg-blue-500'
  },
  {
    id: 'align',
    title: 'Align',
    description: 'Align with business goals',
    icon: Target,
    color: 'bg-indigo-500'
  },
  {
    id: 'design',
    title: 'Design',
    description: 'Design data solution',
    icon: Settings,
    color: 'bg-purple-500'
  },
  {
    id: 'govern',
    title: 'Govern',
    description: 'Data governance & policies',
    icon: Shield,
    color: 'bg-green-500'
  },
  {
    id: 'enable',
    title: 'Enable',
    description: 'Technology & people enablers',
    icon: Zap,
    color: 'bg-yellow-500'
  },
  {
    id: 'optimize',
    title: 'Optimize',
    description: 'Optimize and evolve',
    icon: TrendingUp,
    color: 'bg-red-500'
  }
]

const wizardSteps = [
  {
    phase: 'discover',
    title: 'What best describes your organization?',
    type: 'radio',
    required: true,
    field: 'organization_type',
    options: [
      { value: 'startup', label: 'Startup', color: 'bg-green-500' },
      { value: 'scaleup', label: 'Scale-up', color: 'bg-blue-500' },
      { value: 'established', label: 'Established Company', color: 'bg-purple-500' },
      { value: 'enterprise', label: 'Enterprise', color: 'bg-orange-500' },
      { value: 'nonprofit', label: 'Non-profit', color: 'bg-red-500' }
    ]
  },
  {
    phase: 'discover',
    title: 'Approximately how many employees do you have?',
    type: 'select',
    required: true,
    field: 'company_size',
    options: [
      { value: '1-10', label: '1-10 employees' },
      { value: '11-50', label: '11-50 employees' },
      { value: '51-200', label: '51-200 employees' },
      { value: '201-1000', label: '201-1,000 employees' },
      { value: '1000+', label: '1,000+ employees' }
    ]
  },
  {
    phase: 'align',
    title: 'What are your primary business objectives?',
    type: 'checkbox',
    required: true,
    field: 'business_objectives',
    options: [
      { value: 'growth', label: 'Revenue growth' },
      { value: 'efficiency', label: 'Operational efficiency' },
      { value: 'customer', label: 'Customer experience' },
      { value: 'innovation', label: 'Product innovation' },
      { value: 'compliance', label: 'Regulatory compliance' },
      { value: 'cost', label: 'Cost reduction' }
    ]
  },
  {
    phase: 'design',
    title: 'What is your current data maturity level?',
    type: 'radio',
    required: true,
    field: 'data_maturity',
    options: [
      { value: 'basic', label: 'Basic - Spreadsheets and simple databases' },
      { value: 'developing', label: 'Developing - Some data tools and processes' },
      { value: 'defined', label: 'Defined - Established data infrastructure' },
      { value: 'managed', label: 'Managed - Data governance in place' },
      { value: 'optimized', label: 'Optimized - Advanced analytics and AI' }
    ]
  },
  {
    phase: 'govern',
    title: 'What are your main data governance challenges?',
    type: 'checkbox',
    required: true,
    field: 'governance_challenges',
    options: [
      { value: 'quality', label: 'Data quality issues' },
      { value: 'silos', label: 'Data silos across departments' },
      { value: 'security', label: 'Data security and privacy' },
      { value: 'compliance', label: 'Regulatory compliance' },
      { value: 'access', label: 'Data access and permissions' },
      { value: 'lineage', label: 'Data lineage and documentation' }
    ]
  },
  {
    phase: 'enable',
    title: 'What is your technology environment?',
    type: 'radio',
    required: true,
    field: 'technology_environment',
    options: [
      { value: 'onprem', label: 'On-premises infrastructure' },
      { value: 'cloud', label: 'Cloud-first (AWS, Azure, GCP)' },
      { value: 'hybrid', label: 'Hybrid cloud and on-premises' },
      { value: 'saas', label: 'Primarily SaaS applications' }
    ]
  }
]

export default function WizardFlow() {
  const navigate = useNavigate()
  const { createRecommendation, getRecommendationStatus, getRecommendation, downloadRecommendation, isLoading, error } = useApi()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [recommendation, setRecommendation] = useState(null)
  const [showResults, setShowResults] = useState(false)

  const currentPhase = phases.find(p => p.id === wizardSteps[currentStep]?.phase)
  const progress = ((currentStep + 1) / wizardSteps.length) * 100

  const handleAnswer = (value) => {
    const step = wizardSteps[currentStep]
    setAnswers(prev => ({
      ...prev,
      [step.field]: value
    }))
  }

  const transformAnswersToOrganizationalInput = (answers) => {
    return {
      profile: {
        company_name: "User Organization",
        industry: "technology",
        company_size: answers.company_size || "medium",
        business_model: answers.organization_type || "established",
        geographic_presence: ["US"],
        regulatory_requirements: []
      },
      data_landscape: {
        primary_data_sources: ["CRM", "ERP"],
        data_volume_estimate: "Unknown",
        data_types: ["Customer", "Operational"],
        current_data_tools: [],
        data_governance_maturity: answers.data_maturity || "developing",
        data_quality_issues: answers.governance_challenges?.includes('quality') ? ["Data quality issues"] : [],
        compliance_challenges: answers.governance_challenges?.includes('compliance') ? ["Regulatory compliance"] : []
      },
      business_objectives: {
        strategic_goals: answers.business_objectives || [],
        key_performance_indicators: [],
        digital_transformation_initiatives: [],
        budget_constraints: "Unknown"
      },
      technical_environment: {
        technology_environment: answers.technology_environment || "hybrid",
        cloud_providers: [],
        database_technologies: [],
        technical_team_size: 5,
        scalability_needs: "Standard growth expected"
      },
      challenges: {
        data_silos: answers.governance_challenges?.includes('silos') || false,
        data_quality_issues: answers.governance_challenges?.includes('quality') || false,
        manual_processes: true,
        reporting_delays: false,
        compliance_risks: answers.governance_challenges?.includes('compliance') || false,
        scalability_issues: false,
        skill_gaps: true,
        budget_limitations: false
      }
    }
  }

  const pollRecommendationStatus = async (sessionId) => {
    const maxAttempts = 60 // 5 minutes max
    let attempts = 0
    
    const poll = async () => {
      try {
        const status = await getRecommendationStatus(sessionId)
        setGenerationProgress(status.progress || 0)
        
        if (status.status === 'completed') {
          const result = await getRecommendation(sessionId)
          setRecommendation(result)
          setIsGenerating(false)
          setShowResults(true)
          return
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Recommendation generation failed')
        }
        
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000) // Poll every 5 seconds
        } else {
          throw new Error('Recommendation generation timed out')
        }
      } catch (err) {
        setIsGenerating(false)
        console.error('Error polling status:', err)
      }
    }
    
    poll()
  }

  const handleNext = async () => {
    if (currentStep < wizardSteps.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      // Generate recommendations
      setIsGenerating(true)
      setGenerationProgress(0)
      
      try {
        const organizationalInput = transformAnswersToOrganizationalInput(answers)
        const response = await createRecommendation(organizationalInput)
        setSessionId(response.session_id)
        
        // Start polling for status
        pollRecommendationStatus(response.session_id)
      } catch (err) {
        setIsGenerating(false)
        console.error('Error creating recommendation:', err)
      }
    }
  }

  const handleBack = () => {
    if (showResults) {
      setShowResults(false)
      setRecommendation(null)
      setSessionId(null)
    } else if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    } else {
      navigate('/')
    }
  }

  const handleDownload = async (format = 'markdown') => {
    if (sessionId) {
      try {
        await downloadRecommendation(sessionId, format)
      } catch (err) {
        console.error('Error downloading recommendation:', err)
      }
    }
  }

  const handleStartOver = () => {
    setCurrentStep(0)
    setAnswers({})
    setIsGenerating(false)
    setSessionId(null)
    setGenerationProgress(0)
    setRecommendation(null)
    setShowResults(false)
  }

  const isStepComplete = () => {
    const step = wizardSteps[currentStep]
    const answer = answers[step.field]
    
    if (!step.required) return true
    if (step.type === 'checkbox') {
      return answer && answer.length > 0
    }
    return answer && answer.length > 0
  }

  if (isGenerating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-4">
            Generating Your Data Strategy
          </h2>
          <p className="text-slate-600 mb-6">
            Analyzing your responses and creating personalized recommendations...
          </p>
          <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${generationProgress}%` }}
            />
          </div>
          <p className="text-sm text-slate-500">{generationProgress}% complete</p>
        </div>
      </div>
    )
  }

  if (showResults && recommendation) {
    return (
      <div className="min-h-screen p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900">
              Your Data Strategy Recommendations
            </h1>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Wizard
              </Button>
              <Button
                onClick={handleStartOver}
                variant="outline"
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Start Over
              </Button>
              <Button
                onClick={() => handleDownload('markdown')}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Report
              </Button>
            </div>
          </div>
          
          <ResultsPanel 
            recommendation={recommendation}
            onDownload={handleDownload}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-slate-900">
            Data Strategy Wizard
          </h1>
          <span className="text-sm text-slate-500">
            Phase {Math.floor(currentStep / 2) + 1} of 6
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="phase-progress">
          <div 
            className="phase-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Current Phase */}
        {currentPhase && (
          <div className="flex items-center gap-3 mt-4">
            <div className={`phase-icon ${currentPhase.color}`}>
              <currentPhase.icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">
                {currentPhase.title}: {currentPhase.description}
              </h2>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Conversation */}
          <div className="lg:col-span-2">
            <div className="conversation-panel h-full">
              <ConversationPanel 
                currentStep={currentStep}
                answers={answers}
                organizationType={answers.organization_type}
              />
            </div>
          </div>

          {/* Right Panel - Form + Overview */}
          <div className="space-y-6">
            {/* Current Question */}
            <div className="form-panel">
              <WizardStep
                step={wizardSteps[currentStep]}
                value={answers[wizardSteps[currentStep]?.field] || ''}
                onChange={handleAnswer}
              />
              
              {/* Navigation */}
              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!isStepComplete() || isLoading}
                  className="flex items-center gap-2 flex-1"
                >
                  {currentStep === wizardSteps.length - 1 ? 'Generate Strategy' : 'Next'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>

            {/* Phase Overview */}
            <PhaseOverview 
              phases={phases}
              currentPhase={currentPhase?.id}
              completedPhases={[]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

