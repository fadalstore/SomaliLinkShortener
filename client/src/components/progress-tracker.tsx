import { Check, Loader2 } from 'lucide-react';
import { type BypassRequest } from '@shared/schema';

interface ProgressTrackerProps {
  request: BypassRequest;
}

export function ProgressTracker({ request }: ProgressTrackerProps) {
  const steps = [
    { key: 'validate', title: 'Ka xaqiijinta URL-ka', description: 'URL-ka la sax yahay ayaa la hubinayaa...' },
    { key: 'load', title: 'Furista bogga hore', description: 'Bogga shortener waa la furayo...' },
    { key: 'verification', title: 'Sugista verification', description: 'Sugitaanka verification process...' },
    { key: 'bypass', title: 'Riixista button-ka', description: 'Buttons-yada waa la riixayaa...' },
    { key: 'complete', title: 'Dhamaystir', description: 'URL-ka dhabta ah la helay!' },
  ];

  const completedSteps = request.steps || [];
  const currentStepIndex = completedSteps.length;
  const progress = request.status === 'completed' ? 100 : (currentStepIndex / steps.length) * 100;

  const getCurrentStep = () => {
    if (request.status === 'failed') {
      return { title: 'Khalad ayaa dhacay', description: request.errorMessage || 'Khalad aan la garanayn' };
    }
    if (request.status === 'completed') {
      return { title: 'Guuleysan!', description: 'URL-ka dhabta ah la helay!' };
    }
    if (currentStepIndex < steps.length) {
      return steps[currentStepIndex];
    }
    return { title: 'Bilowga...', description: 'Diyaarinta bypass...' };
  };

  const currentStep = getCurrentStep();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Progress</h3>
        <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
      </div>
      
      <div className="w-full bg-secondary rounded-full h-2">
        <div 
          className="progress-bar bg-primary h-2 rounded-full transition-all duration-300" 
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Current Step */}
      <div className="bg-secondary/50 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              request.status === 'failed' 
                ? 'bg-destructive' 
                : request.status === 'completed' 
                ? 'bg-green-500' 
                : 'bg-primary'
            }`}>
              {request.status === 'failed' ? (
                <span className="text-destructive-foreground text-sm">✕</span>
              ) : request.status === 'completed' ? (
                <Check className="text-white text-sm" />
              ) : (
                <Loader2 className="text-primary-foreground text-sm animate-spin" />
              )}
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{currentStep.title}</p>
            <p className="text-xs text-muted-foreground">{currentStep.description}</p>
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-2">
        {steps.map((step, index) => {
          const stepCompleted = completedSteps.some(s => s.step === step.key && s.completed);
          const isCurrentStep = index === currentStepIndex && request.status === 'processing';
          
          return (
            <div key={step.key} className="flex items-center space-x-3 text-sm">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                stepCompleted 
                  ? 'border-green-500 bg-green-500' 
                  : isCurrentStep 
                  ? 'border-primary bg-primary/10' 
                  : 'border-muted'
              }`}>
                {stepCompleted && <Check className="text-white text-xs" />}
              </div>
              <span className={`${
                stepCompleted || isCurrentStep ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
