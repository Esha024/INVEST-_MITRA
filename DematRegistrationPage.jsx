import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import IntroPage from './pages/IntroPage';
import DashboardPage from './pages/DashboardPage';
import PortfolioPage from './pages/PortfolioPage';
import TransactionsPage from './pages/TransactionsPage';
import FeedbackPage from './pages/FeedbackPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EducationalPage from './pages/EducationalPage';
import ProfilePage from './pages/ProfilePage';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainDashboardPage from './pages/MainDashboardPage';
import LiveDashboardPage from './pages/LiveDashboardPage';
import PaymentPage from './pages/PaymentPage';
import DematRegistrationPage from './pages/DematRegistrationPage';
import InvestmentCalculatorPage from './pages/InvestmentCalculatorPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <Routes>
            <Route path="/" element={<IntroPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/dashboard" element={
              <ProtectedRoute>
                <MainDashboardPage />
              </ProtectedRoute>
            } />

            <Route path="/live-market" element={
              <ProtectedRoute>
                <LiveDashboardPage />
              </ProtectedRoute>
            } />

            <Route path="/portfolio" element={
              <ProtectedRoute>
                <PortfolioPage />
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />

            <Route path="/transactions" element={
              <ProtectedRoute>
                <TransactionsPage />
              </ProtectedRoute>
            } />

            <Route path="/calculator" element={
              <ProtectedRoute>
                <InvestmentCalculatorPage />
              </ProtectedRoute>
            } />

            <Route path="/educational" element={
              <ProtectedRoute>
                <EducationalPage />
              </ProtectedRoute>
            } />

            <Route path="/payment" element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            } />

            <Route path="/demat" element={
              <ProtectedRoute>
                <DematRegistrationPage />
              </ProtectedRoute>
            } />

            <Route path="/feedback" element={
              <ProtectedRoute>
                <FeedbackPage />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
