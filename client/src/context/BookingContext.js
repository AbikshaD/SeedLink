import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext();

export function BookingProvider({ children }) {
  const [booking, setBooking] = useState({
    seedlingType: null,
    seedlingInfo: null,
    bookingType: null, // 'pre-season' | 'normal'
    nursery: null,
    quantity: 0,
    deliveryDate: '',
    transportMethod: null,
    transportCost: 0,
    paymentMethod: null,
    farmerName: '',
    farmerPhone: '',
    farmerAddress: '',
    upiTransactionId: '',
    confirmedBooking: null,
  });

  const updateBooking = (updates) => setBooking((prev) => ({ ...prev, ...updates }));
  const resetBooking = () =>
    setBooking({
      seedlingType: null, seedlingInfo: null, bookingType: null,
      nursery: null, quantity: 0, deliveryDate: '',
      transportMethod: null, transportCost: 0, paymentMethod: null,
      farmerName: '', farmerPhone: '', farmerAddress: '',
      upiTransactionId: '', confirmedBooking: null,
    });

  return (
    <BookingContext.Provider value={{ booking, updateBooking, resetBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export const useBooking = () => useContext(BookingContext);
