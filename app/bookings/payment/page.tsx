"use client";

import React, { useEffect, useState } from "react";
import Stepper from "@/components/ui/Stepper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PaymentPage() {
  const [allowed, setAllowed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const hasfilledTerms = localStorage.getItem("hasfilledTerms");
    if (hasfilledTerms === "true") {
      setAllowed(true);
    } else {
      router.back();
    }
  }, [router]);

  if (!allowed) return null;

  const handleProceed = () => {
    alert("Form saved successfully!");
    localStorage.setItem("hasfilledPayment", "true");
    router.push("/bookings/acknowledgement");
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Stepper currentStep={3} />

      <Card>
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="text-lg font-semibold">
            Amount to Pay: <span className="text-blue-600">₹1,50,000</span>
          </div>

          <div>
            <Label className="block mb-2 text-sm font-medium">
              Select Payment Method
            </Label>
            <RadioGroup defaultValue="upi" className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi">UPI</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card">Credit / Debit Card</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="netbanking" id="netbanking" />
                <Label htmlFor="netbanking">Net Banking</Label>
              </div>
            </RadioGroup>
          </div>

          <Button className="w-full bg-blue-600 hover:bg-blue-700 cursor-pointer">
            Pay Now
          </Button>

          <Link href={"/bookings/acknowledgement"}>
            <div className="flex justify-center mt-4">
              <Button
                onClick={handleProceed}
                className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
              >
                Proceed
              </Button>
            </div>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
