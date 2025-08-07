'use client';

import React, { useEffect, useState } from 'react';
import Stepper from '@/components/ui/Stepper';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function AcknowledgementPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const hasFilledPayment = localStorage.getItem("hasfilledPayment");
      if (hasFilledPayment === "true") {
        setAllowed(true);
      } else {
        router.back();
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
      router.back();
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const handleDashboard = () => {
    try {
      localStorage.removeItem("hasfilledPayment");
      localStorage.removeItem("hasfilledTerms");
      localStorage.removeItem("hasfilledForm");
      router.push('/dashboard');
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      router.push('/dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!allowed) return null;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Stepper currentStep={4} />

      <Card className="text-center p-6">
        <CardHeader>
          <CheckCircle2 
            className="mx-auto text-green-600 w-12 h-12" 
            aria-label="Success checkmark"
          />
          <h1 className="text-2xl font-bold mt-4">Payment Successful</h1>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-gray-600">
            Thank you for your payment. Your booking has been confirmed and a receipt has been sent to your registered email.
          </p>

          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm text-muted-foreground">
              Booking ID: <span className="font-medium text-black">#RSP{Date.now().toString().slice(-8)}</span>
            </p>
          </div>

          <div className="pt-4">
            <Button 
              onClick={handleDashboard} 
              className="bg-blue-600 hover:bg-blue-700"
              aria-label="Go to dashboard"
            >
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
