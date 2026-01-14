import { useAuth, AuthProvider } from './contexts/AuthContext';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import AdminSetup from './components/AdminSetup';
import { LogOut, UtensilsCrossed } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

function AppContent() {
  const { user, profile, loading, signOut } = useAuth();
  const [showSetup, setShowSetup] = useState(false);
  const [adminExists, setAdminExists] = useState(true);

  useEffect(() => {
    checkAdminExists();
  }, []);

  const checkAdminExists = async () => {
    const { data } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('is_admin', true)
      .limit(1);

    setAdminExists(!!(data && data.length > 0));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (showSetup || (!adminExists && !user)) {
    return <AdminSetup onComplete={() => {
      setShowSetup(false);
      setAdminExists(true);
    }} />;
  }

  if (!user || !profile) {
    return <Auth />;
  }

  if (!profile.is_approved && !profile.is_admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="bg-yellow-100 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            <UtensilsCrossed className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Approval Pending
          </h2>
          <p className="text-gray-600 mb-6">
            Your account is waiting for admin approval. You'll be able to access the canteen menu once approved.
          </p>
          <button
            onClick={signOut}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-orange-500 p-2 rounded-lg">
                <UtensilsCrossed className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Office Canteen</h1>
                <p className="text-sm text-gray-600">
                  Welcome, {profile.full_name}
                  {profile.is_admin && (
                    <span className="ml-2 bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-medium">
                      Admin
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {profile.is_admin ? <AdminDashboard /> : <UserDashboard />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
