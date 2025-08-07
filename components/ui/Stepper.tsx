"use client";

import React from 'react';
import { Check } from 'lucide-react';

type Step = {
  title: string;
  subtitle: string;
};

const steps: Step[] = [
  // { title: "Step 1", subtitle: "Review\nInventory & Price Details" },
  { title: "Step 1", subtitle: "Fill\nApplication Form" },
  { title: "Step 2", subtitle: "Terms and\n Conditions" },
  { title: "Step 3", subtitle: "Select\nPayment Method" },
  { title: "Step 4", subtitle: "Acknowledgement" },
];

type StepperProps = {
  currentStep: number; // 1-based index (1 to 4)
};

const Stepper: React.FC<StepperProps> = ({ currentStep }) => {
  const getStepStatus = (stepNumber: number): 'completed' | 'current' | 'upcoming' => {
    if (stepNumber < currentStep) return 'completed';
    if (stepNumber === currentStep) return 'current';
    return 'upcoming';
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="relative mb-8">
        {/* Background connecting line */}
        <div className="absolute top-5 left-0 h-0.5 bg-gray-200" style={{ left: '2.5rem', right: '2.5rem' }} />
        
        {/* Progress line */}
        <div 
          className="absolute top-5 left-0 h-0.5 bg-green-500 transition-all duration-500 ease-in-out" 
          style={{ 
            left: '2.5rem',
            width: `calc(${((currentStep - 1) / (steps.length - 1)) * 100}% - 4rem)`
          }} 
        />

        <div className="flex justify-between items-start relative">
          {steps.map((step, index) => {
            const status = getStepStatus(index + 1);

            return (
              <div key={index} className="flex flex-col items-center relative z-10">
                {/* Step Circle */}
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                    ${status === 'completed' 
                      ? 'bg-green-500 text-white shadow-lg' 
                      : status === 'current'
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-lg'
                      : 'bg-white text-gray-500 border-2 border-gray-200'
                    }
                  `}
                >
                  {status === 'completed' ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    index + 1
                  )}
                </div>
                
                {/* Step Info */}
                <div className="mt-3 text-center max-w-24">
                  <div className={`text-sm font-medium leading-tight ${
                    status === 'current' ? 'text-blue-600' : 
                    status === 'completed' ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 leading-tight whitespace-pre-wrap">
                    {step.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Stepper;