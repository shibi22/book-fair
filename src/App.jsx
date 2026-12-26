import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BookFairProvider, useBookFair } from './context/BookFairContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

const BooksPage = lazy(() => import('./pages/BooksPage'));
const ActivitiesPage = lazy(() => import('./pages/ActivitiesPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function ToastBanner() {
  const { toast } = useBookFair();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full shadow-xl text-sm font-bold ${
            toast.tone === 'error'
              ? 'bg-[#8F0A20] text-white'
              : 'bg-[#1F1A24] text-[#FFB000]'
          }`}
        >
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BookFairProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#1F1A24]">
            <Navbar />
            <div className="flex-1">
              <Suspense
                fallback={
                  <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm font-semibold text-[#5A5260]">
                    Loading page...
                  </div>
                }
              >
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/books" element={<BooksPage />} />
                  <Route path="/activities" element={<ActivitiesPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
            </div>
            <Footer />
            <CartDrawer />
            <ToastBanner />
          </div>
        </BrowserRouter>
      </BookFairProvider>
    </MotionConfig>
  );
}

export default App;
