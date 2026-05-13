import React from 'react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps?: number;
}

export function ProgressBar({ currentStep, totalSteps = 3 }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-2 w-full">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const stepNumber = index + 1;
        const isActiveOrPast = stepNumber <= currentStep;
        
        return (
          <div
            key={stepNumber}
            className={`h-1.5 rounded-full flex-1 transition-colors duration-300 ${
              isActiveOrPast ? 'bg-primary' : 'bg-muted'
            }`}
          />
        );
      })}
    </div>
  );
}
