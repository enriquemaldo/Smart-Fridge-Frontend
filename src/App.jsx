import React, { useState } from 'react';
import Auth from './components/Auth';
import FridgeDashboard from './components/FridgeDashboard';
import ReceiptUpload from './components/ReceiptUpload';
import { LayoutDashboard, Camera, LogOut } from 'lucide-react';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'scan'

  if (!token) {
    return <Auth onLogin={() => setToken(localStorage.getItem('token'))} />;
  }

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <nav className="w-20 md:w-64 bg-white border-r border-gray-100 flex flex-col p-4">
        <div className="flex-1 space-y-2">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'dashboard' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <LayoutDashboard size={24} />
            <span className="hidden md:block font-bold">Dashboard</span>
          </button>
          <button 
            onClick={() => setView('scan')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'scan' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Camera size={24} />
            <span className="hidden md:block font-bold">Scan Receipt</span>
          </button>
        </div>
        
        <button onClick={logout} className="flex items-center gap-3 p-3 text-gray-400 hover:text-red-500 transition-all">
          <LogOut size={24} />
          <span className="hidden md:block font-bold">Logout</span>
        </button>
      </nav>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto">
        {view === 'dashboard' ? <FridgeDashboard /> : <ReceiptUpload />}
      </main>
    </div>
  );
};

export default App;
