import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import HomePage from './pages/HomePage';
import BookingTypePage from './pages/BookingTypePage';
import NurseryListPage from './pages/NurseryListPage';
import NurseryDetailPage from './pages/NurseryDetailPage';
import BookingFormPage from './pages/BookingFormPage';
import ConfirmationPage from './pages/ConfirmationPage';
import HowItWorksPage from './pages/HowItWorksPage';

import FarmerDashboard from './pages/farmer/FarmerDashboard';
import CropRecommendationPage from './pages/farmer/CropRecommendationPage';
import NurseryDashboard from './pages/nursery/NurseryDashboard';
import NurseryOrders from './pages/nursery/NurseryOrders';
import NurseryInventory from './pages/nursery/NurseryInventory';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 80 }}></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />

        {/* Farmer flow — protected */}
        <Route path="/booking-type/:seedlingType" element={<ProtectedRoute role="farmer"><BookingTypePage /></ProtectedRoute>} />
        <Route path="/nurseries/:seedlingType/:bookingType" element={<ProtectedRoute role="farmer"><NurseryListPage /></ProtectedRoute>} />
        <Route path="/nursery/:nurseryId" element={<ProtectedRoute role="farmer"><NurseryDetailPage /></ProtectedRoute>} />
        <Route path="/book" element={<ProtectedRoute role="farmer"><BookingFormPage /></ProtectedRoute>} />
        <Route path="/confirmation" element={<ProtectedRoute role="farmer"><ConfirmationPage /></ProtectedRoute>} />
        <Route path="/farmer/dashboard" element={<ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/farmer/crop-recommendation" element={<ProtectedRoute role="farmer"><CropRecommendationPage /></ProtectedRoute>} />

        {/* Nursery flow — protected */}
        <Route path="/nursery-dashboard" element={<ProtectedRoute role="nursery"><NurseryDashboard /></ProtectedRoute>} />
        <Route path="/nursery-orders" element={<ProtectedRoute role="nursery"><NurseryOrders /></ProtectedRoute>} />
        <Route path="/nursery-inventory" element={<ProtectedRoute role="nursery"><NurseryInventory /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <Router>
          <AppRoutes />
        </Router>
      </BookingProvider>
    </AuthProvider>
  );
}
