import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MemoryProvider } from './contexts/MemoryContext';
import { AuthForm } from './components/AuthForm';
import { Dashboard } from './components/Dashboard';

function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-16 h-16 bg-blue-600 rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ position: 'fixed', right: 8, bottom: 8, zIndex: 60 }}>
        <div style={{ background: 'rgba(0,0,0,0.6)', color: 'white', padding: 8, borderRadius: 6, fontSize: 12 }}>
          <div><strong>debug</strong></div>
          <div>isLoading: {String(isLoading)}</div>
          <div>user: {user ? user.fullName || user.email : 'null'}</div>
        </div>
      </div>
      {!user ? <AuthForm /> : <Dashboard />}
    </>
  );
}

function App() {
  // Test Supabase connection when app starts
  useEffect(() => {
    import('./lib/supabase').then(({ testSupabaseConnection }) => {
      testSupabaseConnection().then(isConnected => {
        if (!isConnected) {
          console.error('Failed to connect to Supabase. Please check your configuration.');
        }
      });
    });
  }, []);

  return (
    <AuthProvider>
      <MemoryProvider>
        <AppContent />
      </MemoryProvider>
    </AuthProvider>
  );
}

export default App;
