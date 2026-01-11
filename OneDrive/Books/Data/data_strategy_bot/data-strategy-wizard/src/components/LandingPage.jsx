import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { 
  Search, 
  Target, 
  Settings, 
  Shield, 
  Zap, 
  TrendingUp,
  CheckCircle,
  Download,
  Clock,
  Globe
} from 'lucide-react'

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

const benefits = [
  'Comprehensive data strategy assessment',
  'Personalized recommendations based on your needs',
  'Implementation roadmap with priorities',
  'Downloadable strategy report'
]

export default function LandingPage() {
  const navigate = useNavigate()

  const handleStartAssessment = () => {
    navigate('/wizard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="wizard-card max-w-4xl w-full p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            Data Strategy Wizard
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Get a personalized data strategy plan tailored to your organization's needs
          </p>
        </div>

        {/* Phases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {phases.map((phase) => {
            const IconComponent = phase.icon
            return (
              <div key={phase.id} className="landing-phase-card text-center">
                <div className={`landing-phase-icon ${phase.color} mx-auto`}>
                  <IconComponent className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {phase.title}
                </h3>
                <p className="text-sm text-slate-600">
                  {phase.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Benefits Section */}
        <div className="bg-slate-50 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            What you'll get:
          </h3>
          <ul className="space-y-3">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <span className="text-slate-700">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Time and Language Info */}
        <div className="flex items-center justify-center gap-6 text-sm text-slate-500 mb-8">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Takes approximately 10-15 minutes</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            <span>English only</span>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <Button 
            onClick={handleStartAssessment}
            className="cta-button text-lg"
            size="lg"
          >
            Start Data Strategy Assessment
            <Search className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

