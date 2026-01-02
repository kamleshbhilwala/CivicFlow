import React, { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ComplaintWizard from './pages/ComplaintWizard';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import VIPApplication from './pages/VIPApplication';
import { AuthProvider } from './contexts/AuthContext';



const App: React.FC = () => {
  // useEffect(() => {
  //   const cleanup3D = init3DBackground();
  //   return () => {
  //     if (cleanup3D) cleanup3D();
  //   };
  // }, []);

  return (
    <AuthProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<ComplaintWizard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/vip-apply" element={<VIPApplication />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;