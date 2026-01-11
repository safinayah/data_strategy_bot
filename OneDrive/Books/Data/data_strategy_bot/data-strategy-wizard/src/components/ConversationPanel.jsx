const conversationContent = {
  0: {
    initial: "Hello! I'm your Data Strategy Wizard. I'll guide you through six strategic phases to create a tailored data strategy plan. Let's start with understanding your current situation.",
    withAnswer: (orgType) => `Thanks! Understanding your organization type helps me tailor the recommendations. ${
      orgType === 'startup' ? 'As a startup, you\'ll benefit from establishing strong data foundations early.' :
      orgType === 'scaleup' ? 'Scale-ups often need to balance rapid growth with data governance.' :
      orgType === 'established' ? 'Established companies typically focus on optimizing existing data assets.' :
      orgType === 'enterprise' ? 'Enterprises usually need comprehensive governance and compliance strategies.' :
      'Non-profits often prioritize cost-effective solutions with strong impact measurement.'
    }`
  },
  1: {
    initial: "Now let's understand the scale of your organization. This helps determine the complexity of data solutions you'll need.",
    withAnswer: (size) => `Perfect! With ${size} employees, I can recommend appropriately scaled solutions for your organization size.`
  },
  2: {
    initial: "Great! Now let's align your data strategy with your business objectives. Understanding your primary goals ensures our recommendations drive real business value.",
    withAnswer: (objectives) => `Excellent! These objectives will guide our data strategy recommendations to ensure they directly support your business goals.`
  },
  3: {
    initial: "Let's assess your current data maturity. This helps me understand where you are today and what steps will be most valuable for your journey forward.",
    withAnswer: (maturity) => `Thanks! Understanding your current maturity level helps me recommend the right next steps for your data journey.`
  },
  4: {
    initial: "Data governance is crucial for any successful data strategy. Let's identify your main challenges so we can address them effectively.",
    withAnswer: (challenges) => `I understand your governance challenges. These insights will help me prioritize the most impactful recommendations for your situation.`
  },
  5: {
    initial: "Finally, let's understand your technology environment. This ensures our recommendations align with your existing infrastructure and capabilities.",
    withAnswer: (tech) => `Perfect! Understanding your technology environment helps me recommend solutions that integrate well with your current setup.`
  }
}

export default function ConversationPanel({ currentStep, answers, organizationType }) {
  const content = conversationContent[currentStep]
  const stepKey = `step_${currentStep}`
  const currentAnswer = answers[stepKey]
  
  if (!content) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Conversation
          </h2>
          <p className="text-slate-600">
            Ready to continue your data strategy journey!
          </p>
        </div>
      </div>
    )
  }

  const message = currentAnswer && content.withAnswer 
    ? content.withAnswer(currentAnswer)
    : content.initial

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">
        Conversation
      </h2>
      
      <div className="flex-1 flex flex-col justify-center">
        <div className="space-y-4">
          <div className="conversation-bubble">
            {message}
          </div>
          
          {currentAnswer && organizationType && currentStep === 0 && (
            <div className="conversation-bubble">
              What best describes your organization?<br />
              <strong>{organizationType.charAt(0).toUpperCase() + organizationType.slice(1)}</strong>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-slate-50 rounded-lg">
        <p className="text-sm text-slate-600">
          💡 <strong>Tip:</strong> Your answers help me create personalized recommendations. 
          The more specific you are, the better I can tailor the strategy to your needs.
        </p>
      </div>
    </div>
  )
}

