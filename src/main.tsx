import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { testSupabaseConnection } from './lib/supabase';

// Test Supabase connection on app start
testSupabaseConnection().then(connected => {
  console.log('Supabase connection test result:', connected ? 'SUCCESS' : 'FAILED');
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
