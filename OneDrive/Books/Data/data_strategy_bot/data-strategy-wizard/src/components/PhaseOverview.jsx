export default function PhaseOverview({ phases, currentPhase, completedPhases }) {
  return (
    <div className="wizard-card p-6">
      <h3 className="font-semibold text-slate-900 mb-4">Phase Overview</h3>
      <div className="space-y-3">
        {phases.map((phase) => {
          const IconComponent = phase.icon
          const isActive = phase.id === currentPhase
          const isCompleted = completedPhases.includes(phase.id)
          
          return (
            <div
              key={phase.id}
              className={`phase-overview-item ${
                isActive ? 'active' : isCompleted ? 'completed' : ''
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isCompleted 
                  ? 'bg-green-500 text-white' 
                  : isActive 
                    ? phase.color + ' text-white'
                    : 'bg-slate-200 text-slate-500'
              }`}>
                <IconComponent className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-sm">{phase.title}</div>
                <div className="text-xs text-slate-500">{phase.description}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

