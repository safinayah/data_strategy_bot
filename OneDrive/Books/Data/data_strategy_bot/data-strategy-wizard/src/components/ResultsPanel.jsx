import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Download,
  FileText,
  BarChart3,
  Target,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Users,
  DollarSign,
  Calendar
} from 'lucide-react'

export default function ResultsPanel({ recommendation, onDownload }) {
  const [activeTab, setActiveTab] = useState('overview')

  if (!recommendation) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No recommendations available</p>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Executive Summary', icon: FileText },
    { id: 'recommendations', label: 'Recommendations', icon: Target },
    { id: 'roadmap', label: 'Implementation Roadmap', icon: Calendar },
    { id: 'metrics', label: 'Business Metrics', icon: BarChart3 }
  ]

  return (
    <div className="space-y-6">
      {/* Header with Download Options */}
      <div className="wizard-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Data Strategy Report Generated
            </h2>
            <p className="text-slate-600">
              Generated on {new Date(recommendation.generated_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => onDownload('pdf')}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button
              onClick={() => onDownload('markdown')}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {recommendation.recommendations?.length || 0}
            </div>
            <div className="text-sm text-blue-700">Recommendations</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {recommendation.implementation_roadmap?.phases?.length || 3}
            </div>
            <div className="text-sm text-green-700">Implementation Phases</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {recommendation.business_metrics?.roi_estimate || 'TBD'}
            </div>
            <div className="text-sm text-purple-700">Expected ROI</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">
              {recommendation.implementation_roadmap?.timeline || '6-12'} months
            </div>
            <div className="text-sm text-orange-700">Timeline</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="wizard-card">
        <div className="border-b border-slate-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const IconComponent = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Executive Summary
                </h3>
                <div className="prose prose-slate max-w-none">
                  <p className="text-slate-700 leading-relaxed">
                    {recommendation.executive_summary || 
                     "Based on your organizational profile and requirements, we've developed a comprehensive data strategy that aligns with your business objectives and current maturity level."}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Current State Overview
                </h3>
                <div className="prose prose-slate max-w-none">
                  <p className="text-slate-700 leading-relaxed">
                    {recommendation.current_state_overview || 
                     "Your organization shows strong potential for data-driven transformation. Key areas for improvement include data governance, integration capabilities, and analytics maturity."}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Key Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Strengths</span>
                    </div>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Clear business objectives</li>
                      <li>• Technology infrastructure in place</li>
                      <li>• Leadership commitment to data initiatives</li>
                    </ul>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5 text-orange-600" />
                      <span className="font-medium text-orange-800">Opportunities</span>
                    </div>
                    <ul className="text-sm text-orange-700 space-y-1">
                      <li>• Improve data governance processes</li>
                      <li>• Enhance analytics capabilities</li>
                      <li>• Strengthen data quality measures</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Strategic Recommendations
              </h3>
              
              {recommendation.recommendations && recommendation.recommendations.length > 0 ? (
                <div className="space-y-4">
                  {recommendation.recommendations.map((rec, index) => (
                    <div key={index} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-900 mb-2">
                            {rec.title || `Recommendation ${index + 1}`}
                          </h4>
                          <p className="text-slate-600 text-sm mb-3">
                            {rec.description || rec.summary || "Detailed recommendation description"}
                          </p>
                          <div className="flex items-center gap-4 text-xs">
                            <span className={`px-2 py-1 rounded ${
                              rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                              rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {rec.priority || 'Medium'} Priority
                            </span>
                            <span className="text-slate-500">
                              Impact: {rec.impact || 'High'}
                            </span>
                            <span className="text-slate-500">
                              Effort: {rec.effort || 'Medium'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Mock recommendations if none provided */}
                  <div className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        1
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 mb-2">
                          Establish Data Governance Framework
                        </h4>
                        <p className="text-slate-600 text-sm mb-3">
                          Implement a comprehensive data governance framework to ensure data quality, security, and compliance across your organization.
                        </p>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="px-2 py-1 rounded bg-red-100 text-red-700">
                            High Priority
                          </span>
                          <span className="text-slate-500">Impact: High</span>
                          <span className="text-slate-500">Effort: Medium</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        2
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 mb-2">
                          Modernize Data Infrastructure
                        </h4>
                        <p className="text-slate-600 text-sm mb-3">
                          Upgrade your data infrastructure to support scalable analytics and real-time data processing capabilities.
                        </p>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                            Medium Priority
                          </span>
                          <span className="text-slate-500">Impact: High</span>
                          <span className="text-slate-500">Effort: High</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Implementation Roadmap
              </h3>
              
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">Phase 1: Foundation (Months 1-3)</h4>
                      <p className="text-sm text-slate-600">Establish data governance and basic infrastructure</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 space-y-1 ml-11">
                    <li>• Set up data governance committee</li>
                    <li>• Define data quality standards</li>
                    <li>• Implement basic data cataloging</li>
                  </ul>
                </div>

                <div className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">Phase 2: Enhancement (Months 4-6)</h4>
                      <p className="text-sm text-slate-600">Improve data integration and analytics capabilities</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 space-y-1 ml-11">
                    <li>• Deploy data integration platform</li>
                    <li>• Implement self-service analytics</li>
                    <li>• Train data stewards</li>
                  </ul>
                </div>

                <div className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">Phase 3: Optimization (Months 7-12)</h4>
                      <p className="text-sm text-slate-600">Advanced analytics and AI implementation</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 space-y-1 ml-11">
                    <li>• Deploy machine learning models</li>
                    <li>• Implement real-time analytics</li>
                    <li>• Establish data science team</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'metrics' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Business Metrics & ROI
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Expected Benefits</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <span className="text-sm text-green-800">Decision Speed</span>
                      <span className="font-semibold text-green-600">+40%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm text-blue-800">Data Quality</span>
                      <span className="font-semibold text-blue-600">+60%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <span className="text-sm text-purple-800">Operational Efficiency</span>
                      <span className="font-semibold text-purple-600">+25%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Investment Overview</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-700">Technology</span>
                      <span className="font-semibold text-slate-900">$150K</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-700">Training & Change</span>
                      <span className="font-semibold text-slate-900">$75K</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-700">Consulting</span>
                      <span className="font-semibold text-slate-900">$100K</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border-t-2 border-blue-200">
                      <span className="text-sm font-medium text-blue-800">Total Investment</span>
                      <span className="font-bold text-blue-600">$325K</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  <h4 className="font-semibold text-slate-900">Projected ROI</h4>
                </div>
                <p className="text-2xl font-bold text-green-600 mb-2">250% over 3 years</p>
                <p className="text-sm text-slate-600">
                  Expected payback period: 18 months through improved efficiency and decision-making capabilities.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

