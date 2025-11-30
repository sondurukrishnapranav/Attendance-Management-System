import React, { useContext, useState } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Auth from './components/Auth';
import EmployeeDashboard from './components/EmployeeDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import Profile from './components/Profile';
import { Loader2 } from 'lucide-react';

const AppContent = () => {
  const { user, loading, login } = useContext(AuthContext);
  const [view, setView] = useState('dashboard');

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  if (!user) return <Auth onLogin={login} />; 

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
           <h1 className="text-3xl font-bold text-gray-900 capitalize">{view}</h1>
           <div className="flex gap-2">
             <button onClick={() => setView('dashboard')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === 'dashboard' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Dashboard</button>
             <button onClick={() => setView('profile')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === 'profile' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Profile</button>
           </div>
        </div>
        {view === 'profile' ? <Profile user={user} /> : (user.role === 'manager' ? <ManagerDashboard /> : <EmployeeDashboard user={user} />)}
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>;
}