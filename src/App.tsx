import { MotionConfig } from 'motion/react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { CivicProvider } from './context/CivicContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <CivicProvider>
          <AppRoutes />
          <ToastContainer />
        </CivicProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
