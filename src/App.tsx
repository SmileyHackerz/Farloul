import { AppProvider, useApp } from './context/AppContext';
import AuthFlow from './components/AuthFlow';
import MainLayout from './components/MainLayout';

function AppContent() {
  const { user } = useApp();

  if (!user || !user.isLoggedIn) {
    return <AuthFlow />;
  }

  return <MainLayout />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
