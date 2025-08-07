"use client";
import Header from "@/components/ui/Header";
import Stepper from "@/components/ui/Stepper";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense } from "react";


function Inventory() {
  const router = useRouter();
  
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8 mt-20">
        {/* Project Info */}
        <div className="text-center">
          <h2 className="text-2xl font-semibold">BOOKING PROCESS</h2>
          <p className="text-lg font-medium mt-2">Solaris Joka</p>
          <p className="text-sm text-gray-500">Joka, West Bengal</p>
        </div>

        {/* Stepper */}
        <div className="mt-6">
          <Stepper currentStep={1} />
        </div>

        {/* Inventory Details */}
        <h3 className="text-2xl flex justify-center font-semibold mb-4">
          Review Inventory & Price Details
        </h3>
        <div className="mt-10 border border-gray-200 rounded-lg p-6 shadow-sm">
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-700">
              <div>
                <span className="font-medium">Inventory Number:</span> G4123
              </div>
              <div>
                <span className="font-medium">Built-Up Area:</span> 2651 sq.ft
              </div>
              <div>
                <span className="font-medium">Category:</span> Residential Flat
              </div>
              <div>
                <span className="font-medium">Carpet Area:</span> 2513 sq.ft
              </div>
              <div>
                <span className="font-medium">Property Type:</span> 3 BHK + 1T
              </div>
              <div>
                <span className="font-medium">Facing:</span> NA
              </div>
              <div>
                <span className="font-medium">Tower & Floor:</span> Tower C,
                11th Floor
              </div>
              <div className="col-span-2">
                <span className="font-medium">Extra Charges:</span> A1
                <br />
                <span className="text-blue-600 text-xs cursor-pointer">
                  READ MORE
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Plan */}
        <div className="mt-8 space-y-6">
          <div>
            <h4 className="font-semibold">Choose Payment Plan</h4>
            <div className="mt-2 space-x-4 text-sm">
              <label>
                <input type="radio" checked readOnly /> CLP Plan
              </label>
              <label>
                <input type="radio" readOnly /> DP Plan
              </label>
            </div>
          </div>

          {/* Property Options */}
          <div>
            <h4 className="font-semibold">
              Select Available Associated Property
            </h4>
            <div className="space-y-4 mt-2">
              <label className="block border p-4 rounded cursor-pointer">
                <input type="radio" name="property" className="mr-2" />
                2-Wheeler Parking - Covered | Carpet Area: 25 sq.ft | Base
                Price: ₹10,000.00
              </label>
              <label className="block border p-4 rounded cursor-pointer">
                <input type="radio" name="property" className="mr-2" />
                4-Wheeler Open Parking - Open | Carpet Area: 135 sq.ft | Base
                Price: ₹3,00,000.00
              </label>
              <label className="block border p-4 rounded cursor-pointer">
                <input type="radio" name="property" className="mr-2" />
                4-Wheeler Covered Parking - Covered | Carpet Area: 135 sq.ft |
                Base Price: ₹3,25,000.00
              </label>
            </div>
          </div>
        </div>

        {/* Price Breakup */}
        <div className="mt-10 border border-gray-300 rounded-md p-6">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-base">
              Price Breakup (CLP Plan)
            </h4>
            <span className="text-sm text-blue-600 cursor-pointer">
              Change Payment Plan
            </span>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <div className="flex justify-between">
              <span>Base Price</span>
              <span>₹1,85,00,000</span>
            </div>
            <div className="flex justify-between">
              <span>Height PLC</span>
              <span>₹8,00,000</span>
            </div>
            <div className="flex justify-between">
              <span>General PLC</span>
              <span>₹0</span>
            </div>
            <div className="pt-2 border-t">
              <div className="font-medium mb-2">Extra Charges</div>
              <ul className="space-y-1 text-xs text-gray-600 list-disc list-inside">
                <li>Advance Maintenance Charges - A1 ₹2,25,000</li>
                <li>Club Charges - A1 ₹2,50,000</li>
                <li>Security Deposit - A1 ₹2,00,000</li>
                <li>Formation Charges - A1 ₹1,00,000</li>
                <li>Infrastructure + Cable/Line Setup - A1 ₹9,00,000</li>
              </ul>
            </div>

            <div className="flex justify-between font-semibold border-t pt-4">
              <span>Total Price (without tax)</span>
              <span>₹1,63,63,000</span>
            </div>

            <div className="pt-2 border-t">
              <div className="font-medium mb-2">Tax Breakup</div>
              <ul className="space-y-1 text-xs text-gray-600 list-disc list-inside">
                <li>GST 100% applicable on Base Price ₹11,85,000</li>
                <li>GST 100% applicable on Height PLC ₹0</li>
                <li>GST 18% on Extra Charges ₹2,64,050</li>
              </ul>
            </div>

            <div className="flex justify-between font-semibold border-t pt-4">
              <span>Total Tax</span>
              <span>₹14,50,050</span>
            </div>

            <div className="flex justify-between font-bold text-blue-700 text-lg border-t pt-4">
              <span>Total Price (incl. all items as above)</span>
              <span>₹1,74,74,906</span>
            </div>

            <div className="text-right text-sm mt-1 text-gray-600">
              Booking Amount: ₹2,00,000
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <button
             onClick={() => router.back()}
              className="px-4 py-2 border border-gray-400 rounded cursor-pointer"
            >
              Back
            </button>
            <Link href={"/bookings/booking-form"}>
              <button className="px-4 py-2 bg-blue-600 text-white font-semibold rounded cursor-pointer hover:bg-blue-700">
                Proceed to Book
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


function InventoryWithSuspense() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
      <Inventory />
    </Suspense>
  );
}
export default InventoryWithSuspense;