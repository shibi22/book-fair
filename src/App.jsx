import React, { Component, Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BookFairProvider, useBookFair } from './context/BookFairContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { VideoPromoModal } from './components/VideoPromoModal';
import { HomePage } from './pages/HomePage';
import { BooksPage } from './pages/BooksPage';

const ActivitiesPage = lazy(() => import('./pages/ActivitiesPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display font-extrabold text-2xl text-[#1F1A24]">
            Something went wrong loading this page
          </h1>
          <p className="text-sm text-[#5A5260]">
            {this.state.error?.message || 'A new version of the site may have been deployed.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
              <RouteErrorBoundary>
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
              </RouteErrorBoundary>
            </div>
            <Footer />
            <CartDrawer />
            <VideoPromoModal />
            <ToastBanner />
          </div>
        </BrowserRouter>
      </BookFairProvider>
    </MotionConfig>
  );
}

export default App;
