import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, MessageCircle, ChevronRight, ChevronDown, User, FileText, ShieldCheck } from 'lucide-react';
import Footer from './Footer';
import AuthModal from './AuthModal';
import LanguageSelector from './LanguageSelector';
import Chatbot from './Chatbot';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

import VIPBadge from './VIPBadge';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, openAuthModal, logout } = useAuth();

  // Sticky Header Effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToSection = (id: string) => {
    setIsMenuOpen(false);
    if (id === 'contact-section') {
      setIsChatOpen(true);
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGetStarted = () => {
    setIsMenuOpen(false);
    if (user) {
      navigate('/create');
    } else {
      openAuthModal();
    }
  };

  const handleLogout = () => {
    logout();
    setIsProfileMenuOpen(false);
    navigate('/');
  };

  const NavLink = ({ to, label, isActive, onClick }: { to?: string, label: string, isActive?: boolean, onClick?: () => void }) => {
    // Exact match for the reference: Text color changes to blue, underline appears
    const activeClass = isActive
      ? "text-blue-500 after:w-full"
      : "text-slate-300 hover:text-white hover:after:w-full";

    return (
      <div className="relative">
        {to ? (
          <Link
            to={to}
            className={`
              relative py-2 text-sm font-semibold transition-colors duration-300
              after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-blue-500 after:transition-all after:duration-300 after:w-0
              ${activeClass}
            `}
          >
            {label}
          </Link>
        ) : (
          <button
            onClick={onClick}
            className={`
              relative py-2 text-sm font-semibold transition-colors duration-300
              after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-blue-500 after:transition-all after:duration-300 after:w-0
              ${activeClass}
            `}
          >
            {label}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-slate-100 font-sans transition-colors duration-300 relative overflow-x-hidden">

      <AuthModal />
      <Chatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Floating Chat Launcher */}
      <button
        onClick={() => setIsChatOpen(true)}
        className={`fixed bottom-6 right-6 z-40 p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-lg shadow-blue-600/30 transition-all duration-300 transform group ${isChatOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100 hover:scale-110 active:scale-95'}`}
        aria-label="Open Support Chat"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Sticky Header - Matched to Reference */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${isScrolled ? 'bg-[#0f172a]/90 backdrop-blur-md border-slate-800 py-3 shadow-lg' : 'bg-transparent border-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">

          {/* Logo - Simple Text Gradient */}
          <Link
            to="/"
            className="group outline-none flex items-center"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            {/* Can add Icon here if needed, but text is primary in reference */}
            <div className="w-8 h-8 mr-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/20">
              C
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white group-hover:text-blue-400 transition-colors">
              CIVIC FLOW
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            <NavLink to="/" label={t('nav.home')} isActive={location.pathname === '/'} />
            {user && (
              <NavLink to="/dashboard" label={t('nav.dashboard')} isActive={location.pathname === '/dashboard'} />
            )}
            <NavLink onClick={() => handleScrollToSection('how-it-works')} label={t('nav.howItWorks')} />
            <NavLink onClick={() => setIsChatOpen(true)} label={t('nav.contact')} />

            <div className="h-5 w-px bg-slate-700 mx-2"></div>

            <LanguageSelector />

            {/* Profile / Login */}
            {user ? (
              <div className="relative ml-2">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className={`flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-full transition-all duration-200 border border-transparent
                    ${isProfileMenuOpen ? 'bg-slate-800 border-slate-700' : 'hover:bg-slate-800/50'}
                  `}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white uppercase border border-slate-600">
                    {user.name.substring(0, 2)}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-bold text-slate-200">
                      {user.name.split(' ')[0]}
                    </p>
                  </div>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#1e293b] border border-slate-700 rounded-xl shadow-2xl py-2 animate-fade-in-down origin-top-right overflow-hidden z-50">
                    <div className="px-5 py-3 border-b border-slate-700 bg-slate-800/50">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-100 truncate">{user.email || user.phone}</p>
                        <VIPBadge role={user.role} category={user.vipDetails?.category} />
                      </div>
                    </div>

                    <div className="p-1 space-y-0.5">
                      <Link to="/profile" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors">
                        <User className="w-4 h-4" /> {t('nav.profile') || 'Profile'}
                      </Link>
                      <Link to="/dashboard" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors">
                        <LayoutDashboard className="w-4 h-4" /> {t('nav.dashboard')}
                      </Link>
                      <Link to="/create" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors">
                        <FileText className="w-4 h-4" /> {t('nav.newComplaint')}
                      </Link>
                      {user.role === UserRole.ADMIN && (
                        <Link to="/admin" onClick={() => setIsProfileMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg text-red-400 hover:bg-red-900/20 transition-colors">
                          <ShieldCheck className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <div className="my-1 border-t border-slate-700"></div>
                      <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg text-red-400 hover:bg-red-900/20 transition-colors">
                        <LogOut className="w-4 h-4" /> {t('btn.logout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleGetStarted}
                className="ml-6 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-sm shadow-lg shadow-blue-600/20 transition-all duration-300"
              >
                Get Started
              </button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              className="p-2 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMenuOpen && (
          <div className="lg:hidden fixed top-[72px] left-0 w-full bg-[#0f172a]/98 backdrop-blur-xl border-t border-slate-800 shadow-2xl p-6 animate-fade-in-down h-screen overflow-y-auto">
            <div className="flex flex-col space-y-4">
              {user && (
                <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl mb-4 border border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {user.name.substring(0, 2)}
                  </div>
                  <div>
                    <p className="font-bold text-white">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email || user.phone}</p>
                  </div>
                </div>
              )}

              <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium text-slate-300 hover:text-white py-2 border-b border-slate-800">
                {t('nav.home')}
              </Link>

              {user && (
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="text-lg font-medium text-slate-300 hover:text-white py-2 border-b border-slate-800">
                  {t('nav.dashboard')}
                </Link>
              )}

              <button onClick={() => { setIsMenuOpen(false); setIsChatOpen(true); }} className="text-left text-lg font-medium text-slate-300 hover:text-white py-2 border-b border-slate-800">
                {t('nav.contact')}
              </button>

              <div className="mt-8 pt-4">
                {user ? (
                  <button onClick={handleLogout} className="w-full text-center px-4 py-3 rounded-xl font-bold text-red-400 bg-red-900/10 border border-red-900/30">
                    {t('btn.logout')}
                  </button>
                ) : (
                  <button onClick={handleGetStarted} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold">
                    Get Started
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-full relative z-10 pt-24">
        {children}
      </main>

      <Footer onOpenChat={() => setIsChatOpen(true)} />
    </div>
  );
};

export default Layout;