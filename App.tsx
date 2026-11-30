import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
// Secondary pages load only when visited, keeping the landing page bundle small
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));

const App: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Suspense fallback={null}>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/refund-policy" element={<RefundPolicyPage />} />
    </Routes>
    </Suspense>
  );
};

export default App;