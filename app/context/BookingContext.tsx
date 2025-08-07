"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

/**
 * BookingInfo holds the selection a user makes when booking a unit.
 */
export interface BookingInfo {
  projectId: string;
  phaseId:   string;
  unitTypeId: string;
  unitId:     string;
}

interface BookingContextType {
  booking: BookingInfo | null;
  setBooking: (info: BookingInfo) => void;
}

const BookingContext = createContext<BookingContextType>({
  booking: null,
  setBooking: () => {},
});

export function BookingProvider({ children }: { children: ReactNode }) {
  const [booking, setBookingState] = useState<BookingInfo | null>(null);

  
  const setBooking = (info: BookingInfo) => {
    setBookingState(info);
  };

  return (
    <BookingContext.Provider value={{ booking, setBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
