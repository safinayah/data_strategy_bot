import { Button } from '@/components/ui/button'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function WizardStep({ step, value, onChange }) {
  if (!step) return null

  const handleRadioChange = (selectedValue) => {
    onChange(selectedValue)
  }

  const handleCheckboxChange = (selectedValue) => {
    const currentValues = Array.isArray(value) ? value : []
    const newValues = currentValues.includes(selectedValue)
      ? currentValues.filter(v => v !== selectedValue)
      : [...currentValues, selectedValue]
    onChange(newValues)
  }

  const handleSelectChange = (selectedValue) => {
    onChange(selectedValue)
  }

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          {step.title}
        </h3>
        {step.required && (
          <span className="required-badge">
            Required
          </span>
        )}
      </div>

      <div className="space-y-3">
        {step.type === 'radio' && (
          <div className="space-y-3">
            {step.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleRadioChange(option.value)}
                className={`option-button ${
                  value === option.value ? 'selected' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  {option.color && (
                    <div className={`w-4 h-4 rounded ${option.color}`} />
                  )}
                  <span className="font-medium">{option.label}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {step.type === 'checkbox' && (
          <div className="space-y-3">
            {step.options.map((option) => {
              const isSelected = Array.isArray(value) && value.includes(option.value)
              return (
                <button
                  key={option.value}
                  onClick={() => handleCheckboxChange(option.value)}
                  className={`option-button ${
                    isSelected ? 'selected' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 border-2 rounded ${
                      isSelected 
                        ? 'bg-blue-500 border-blue-500' 
                        : 'border-slate-300'
                    }`}>
                      {isSelected && (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-sm" />
                        </div>
                      )}
                    </div>
                    <span className="font-medium">{option.label}</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {step.type === 'select' && (
          <Select value={value} onValueChange={handleSelectChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select an option..." />
            </SelectTrigger>
            <SelectContent>
              {step.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  )
}

