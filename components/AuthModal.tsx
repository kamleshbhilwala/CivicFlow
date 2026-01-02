import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, VIPCategory, VerificationStatus } from '../types';
import {
  X, Smartphone, Loader, AlertTriangle, Mail, User as UserIcon,
  CheckCircle, Shield, Building2, MapPin, Calendar, Upload, FileText,
  ChevronRight, ChevronLeft
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getStates, getDistricts, getCities } from '../data/vip_locations';
import PremiumDropdown from './PremiumDropdown';
import PremiumAutocomplete from './PremiumAutocomplete';
import PremiumDatePicker from './PremiumDatePicker';

type AuthStep = 'landing' | 'google-chooser' | 'phone-otp' | 'email-form';
type AuthTab = 'login' | 'signup' | 'vip';
type VipStep = 1 | 2 | 3 | 4;

const AuthModal: React.FC = () => {
  const { t } = useTranslation();
  const {
    isAuthModalOpen, closeAuthModal,
    loginWithGoogle, fetchGoogleAccountsMock, loginWithGoogleAccountMock,
    loginWithEmail, signupWithEmail, signupVIP,
    sendPhoneOtp, verifyPhoneOtp
  } = useAuth();

  const navigate = useNavigate();

  // Component State
  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [step, setStep] = useState<AuthStep>('landing');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Data State
  const [mockGoogleAccounts, setMockGoogleAccounts] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);

  // VIP State
  const [vipStep, setVipStep] = useState<VipStep>(1);
  const [vipCategory, setVipCategory] = useState<VIPCategory>(VIPCategory.MLA);
  const [vipState, setVipState] = useState('Gujarat'); // Default for demo purpose or empty
  const [vipDistrict, setVipDistrict] = useState('');
  const [vipCity, setVipCity] = useState('');
  const [vipWard, setVipWard] = useState('');

  const [vipName, setVipName] = useState('');
  const [vipDob, setVipDob] = useState('');
  const [vipAge, setVipAge] = useState<number | ''>('');
  const [vipEmail, setVipEmail] = useState('');
  const [vipPassword, setVipPassword] = useState('');
  const [vipIdProof, setVipIdProof] = useState<string | null>(null);

  // Refs
  const vipFileInputRef = React.useRef<HTMLInputElement>(null);

  // Reset on open
  useEffect(() => {
    if (isAuthModalOpen) {
      resetState();
    }
  }, [isAuthModalOpen]);

  const resetState = () => {
    setStep('landing');
    setActiveTab('login');
    setLoading(false);
    setError('');
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setOtp('');
    setGeneratedOtp(null);

    // VIP Reset
    setVipStep(1);
    setVipCategory(VIPCategory.MLA);
    setVipState('Gujarat');
    setVipDistrict('');
    setVipCity('');
    setVipWard('');
    setVipName('');
    setVipDob('');
    setVipAge('');
    setVipEmail('');
    setVipPassword('');
    setVipIdProof(null);
  };

  const handleTabSwitch = (tab: AuthTab) => {
    setActiveTab(tab);
    setError('');
    if (step !== 'landing') {
      setStep('landing');
    }
  };

  // --- GOOGLE FLOW ---
  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      // Attempt Real Google Popup First
      const success = await loginWithGoogle();
      if (success) {
        handleSuccess();
      } else {
        // Fallback: If no real client ID, show Mock Account Chooser
        const accounts = await fetchGoogleAccountsMock();
        setMockGoogleAccounts(accounts);
        setStep('google-chooser');
      }
    } catch (e: any) {
      setError(e.message || "Google Sign-In failed");
    } finally {
      setLoading(false);
    }
  };

  const selectMockGoogleAccount = async (accountId: string) => {
    setLoading(true);
    try {
      await loginWithGoogleAccountMock(accountId);
      handleSuccess();
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  // --- PHONE FLOW ---
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit Indian number");
      return;
    }
    setLoading(true);
    setError('');
    try {
      const code = await sendPhoneOtp(phone);
      setGeneratedOtp(code);
      setStep('phone-otp');
      alert(`[Demo SMS] Your OTP for Civic Lens is ${code}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyPhoneOtp(phone, otp, generatedOtp || '');
      handleSuccess();
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  // --- EMAIL FLOW ---
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'signup') {
        await signupWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      handleSuccess();
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  // --- VIP FLOW ---
  const handleVipDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dob = e.target.value;
    setVipDob(dob);
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setVipAge(age);
    } else {
      setVipAge('');
    }
  };

  const handleVipFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Document size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setVipIdProof(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVipNext = () => {
    setError('');
    // Validation per step
    if (vipStep === 2) {
      if (!vipState || !vipDistrict || !vipCity) {
        setError("Please fill all area details");
        return;
      }
    }
    if (vipStep === 3) {
      if (!vipName || !vipDob || !vipEmail || !vipPassword) {
        setError("Please fill all personal details");
        return;
      }
      if (vipAge === '' || vipAge < 18) {
        setError("You must be at least 18 years old");
        return;
      }
    }
    setVipStep(prev => Math.min(prev + 1, 4) as VipStep);
  };

  const handleVipBack = () => {
    setError('');
    setVipStep(prev => Math.max(prev - 1, 1) as VipStep);
  };

  const handleVipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipIdProof) {
      setError("Please upload Identity Proof");
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signupVIP({
        id: `vip_${Date.now()}`,
        name: vipName,
        email: vipEmail,
        password: vipPassword,
        role: UserRole.VIP_PENDING,
        verificationStatus: VerificationStatus.PENDING,
        badgeEnabled: false,
        vipDetails: {
          category: vipCategory,
          state: vipState,
          district: vipDistrict,
          city: vipCity,
          ward: vipWard,
          dob: vipDob,
          age: Number(vipAge),
          idProof: vipIdProof,
          location: `${vipCity}, ${vipState}`,
          submissionDate: new Date().toISOString(),
          contactNumber: phone || '' // Optional linking if phone flow mixed, but here separate
        }
      });
      alert("Your VIP verification request has been submitted for review.");
      closeAuthModal();
      navigate('/');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    // Get latest user state or rely on service return (optimistic redirect)
    // Using a timeout to allow context update if needed, but optimally we check the storage or direct return
    const stored = localStorage.getItem('civic_user_session');
    if (stored) {
      const u = JSON.parse(stored);
      if (u.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/create');
      }
    } else {
      navigate('/create');
    }
  };

  // --- RENDER HELPERS ---
  const BackButton = () => (
    <button
      onClick={() => { setError(''); setStep('landing'); }}
      className="text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white flex items-center gap-1 mb-4"
    >
      ← {t('btn.back')}
    </button>
  );

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] transition-all border border-gray-200 dark:border-gray-800">

        {/* HEADER */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600 font-sans">
            {t('auth.title')}
          </h2>
          <button
            onClick={closeAuthModal}
            className="text-gray-400 hover:text-white hover:bg-red-500 p-2 rounded-full transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS (Only on landing or email form) */}
        {(step === 'landing' || step === 'email-form') && (
          <div className="flex border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 py-4 text-sm font-bold text-center transition-colors relative ${activeTab === 'login' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
            >
              {t('btn.login')}
              {activeTab === 'login' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary-600 to-primary-400"></div>}
            </button>
            <button
              onClick={() => handleTabSwitch('signup')}
              className={`flex-1 py-4 text-sm font-bold text-center transition-colors relative ${activeTab === 'signup' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
            >
              {t('btn.signup')}
              {activeTab === 'signup' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary-600 to-primary-400"></div>}
            </button>
            <button
              onClick={() => { handleTabSwitch('vip'); setStep('email-form'); /* Reuse container or custom step, actually keep landing but switch view */ }}
              className={`flex-1 py-4 text-sm font-bold text-center transition-colors relative ${activeTab === 'vip' ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
            >
              VIP
              {activeTab === 'vip' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-yellow-600 to-yellow-400"></div>}
            </button>
          </div>
        )}

        {/* BODY */}
        <div className="p-8 overflow-y-auto">
          {error && (
            <div className="mb-6 p-4 text-sm font-semibold rounded-xl border bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border-red-100 dark:border-red-800 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* VIEW: LANDING */}
          {step === 'landing' && (
            <div className="space-y-4 animate-fade-in">
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 p-4 border border-gray-300 dark:border-gray-600 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all font-bold text-gray-700 dark:text-white shadow-sm hover:shadow-md relative overflow-hidden group bg-white dark:bg-gray-800"
              >
                {/* Google Logo SVG */}
                <svg className="w-5 h-5 z-10" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                <span className="z-10 relative">{loading ? 'Connecting...' : t('auth.google')}</span>
                {/* Loading overlay */}
                {loading && <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center z-20"><Loader className="w-5 h-5 animate-spin text-primary-600" /></div>}
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase font-bold tracking-wider">Or</span>
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
              </div>

              <button
                onClick={() => setStep('email-form')}
                className="w-full flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-2xl hover:shadow-lg hover:shadow-primary-500/30 transition-all font-bold group"
              >
                <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {t('auth.email')}
              </button>

              <button
                onClick={() => setStep('phone-otp')}
                className="w-full flex items-center justify-center gap-3 p-4 border border-gray-300 dark:border-gray-600 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all font-bold text-gray-700 dark:text-gray-200 group"
              >
                <Smartphone className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {t('auth.mobile')}
              </button>
            </div>
          )}

          {/* VIEW: MOCK GOOGLE CHOOSER (FALLBACK) */}
          {step === 'google-chooser' && (
            <div className="animate-fade-in">
              <BackButton />
              <div className="text-center mb-6">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Choose an account</h3>
              </div>
              <div className="space-y-3">
                {mockGoogleAccounts.map(acc => (
                  <button
                    key={acc.id}
                    onClick={() => selectMockGoogleAccount(acc.id)}
                    disabled={loading}
                    className="w-full flex items-center gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                  >
                    <img src={acc.avatar} alt={acc.name} className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{acc.name}</p>
                      <p className="text-sm text-gray-500">{acc.email}</p>
                    </div>
                  </button>
                ))}

                <button
                  onClick={handleGoogleLogin}
                  className="w-full flex items-center gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-gray-500" />
                  </div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Use another account</p>
                </button>
              </div>
              {loading && (
                <div className="mt-4 flex justify-center text-primary-600 gap-2 items-center text-sm font-medium">
                  <Loader className="w-4 h-4 animate-spin" /> Signing in...
                </div>
              )}
            </div>
          )}

          {/* VIEW: EMAIL FORM */}
          {step === 'email-form' && (
            <form onSubmit={handleEmailSubmit} className="space-y-5 animate-fade-in">
              {activeTab === 'signup' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 text-gray-900 dark:text-white rounded-xl p-3 focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="e.g. Rahul Sharma"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 text-gray-900 dark:text-white rounded-xl p-3 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 text-gray-900 dark:text-white rounded-xl p-3 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-4 rounded-xl font-bold hover:shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : (activeTab === 'login' ? t('btn.login') : t('btn.signup'))}
              </button>

              <button
                type="button"
                onClick={() => setStep('landing')}
                className="w-full text-center text-sm text-gray-500 mt-2 hover:text-primary-500 font-medium transition-colors"
              >
                Use other methods
              </button>
            </form>
          )}

          {/* VIEW: PHONE OTP FLOW */}
          {step === 'phone-otp' && !generatedOtp && (
            <form onSubmit={handleSendOtp} className="space-y-6 animate-fade-in">
              <BackButton />
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-primary-600 animate-pulse">
                  <Smartphone className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Mobile Verification</h3>
                <p className="text-sm text-gray-500">We'll send a code to your phone</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Mobile Number</label>
                <div className="flex shadow-sm rounded-xl overflow-hidden">
                  <span className="inline-flex items-center px-4 border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-200 font-bold text-base">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 text-gray-900 dark:text-white p-3.5 focus:ring-2 focus:ring-primary-500 outline-none text-lg tracking-wide font-mono"
                    placeholder="98765 43210"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-4 rounded-xl font-bold hover:shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Send OTP'}
              </button>
            </form>
          )}

          {step === 'phone-otp' && generatedOtp && (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-fade-in">
              <button
                type="button"
                onClick={() => setGeneratedOtp(null)}
                className="text-sm text-gray-500 flex items-center gap-1 hover:text-gray-800 dark:hover:text-white transition-colors"
              >
                ← Change Number
              </button>

              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">Enter Verification Code</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Sent to <span className="font-bold text-gray-800 dark:text-white">+91 {phone}</span>
                </p>
                <div className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-xs font-bold border border-green-100 dark:border-green-800/30">
                  <CheckCircle className="w-3 h-3" /> SMS Sent
                </div>
              </div>

              <div className="flex justify-center">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full max-w-[200px] border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 rounded-2xl p-4 text-center text-3xl font-bold tracking-[0.5em] focus:ring-2 focus:ring-primary-500 outline-none text-gray-800 dark:text-white shadow-inner"
                  placeholder="------"
                  maxLength={6}
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-4 rounded-xl font-bold hover:shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Verify & Login'}
              </button>

              <p className="text-xs text-center text-gray-400">
                Didn't receive code? <button type="button" onClick={() => handleSendOtp({ preventDefault: () => { } } as any)} className="text-primary-600 font-bold hover:underline">Resend</button>
              </p>
            </form>
          )}

          {/* VIEW: VIP FORM */}
          {activeTab === 'vip' && (
            <div className="space-y-6 animate-fade-in">
              {/* Progress Bar */}
              <div className="flex items-center gap-1 mb-6">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className={`h-1 flex-1 rounded-full px-0.5 ${s <= vipStep ? 'bg-yellow-500' : 'bg-gray-200 dark:bg-gray-800'}`}></div>
                ))}
              </div>

              <form onSubmit={(e) => e.preventDefault()}>
                {/* STEP 1: CATEGORY */}
                {vipStep === 1 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <Shield className="w-5 h-5 text-yellow-500" /> Select Authority Type
                    </h3>
                    <div className="grid gap-3">
                      {[VIPCategory.MLA, VIPCategory.MAYOR, VIPCategory.COMMISSIONER, VIPCategory.MAMLATDAR, VIPCategory.CORPORATOR, VIPCategory.SARPANCH].map(cat => (
                        <label key={cat} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${vipCategory === cat ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                          <input
                            type="radio"
                            name="vipCategory"
                            checked={vipCategory === cat}
                            onChange={() => setVipCategory(cat)}
                            className="accent-yellow-500 w-5 h-5"
                          />
                          <span className="font-medium text-gray-800 dark:text-gray-200">{cat}</span>
                        </label>
                      ))}
                    </div>
                    <button onClick={handleVipNext} className="w-full mt-4 bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-xl font-bold flex items-center justify-center gap-2">
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* STEP 2: AREA DETAILS */}
                {vipStep === 2 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-yellow-500" /> Area Jurisdiction
                    </h3>

                    {/* State Selection */}
                    <div className="relative z-20">
                      <PremiumDropdown
                        label="State"
                        value={vipState}
                        onChange={(val) => {
                          setVipState(val);
                          setVipDistrict('');
                          setVipCity('');
                        }}
                        options={getStates()}
                        placeholder="Select State"
                        searchable={true}
                      />
                    </div>

                    {/* District Selection */}
                    <div className="relative z-10">
                      <PremiumAutocomplete
                        label="District"
                        value={vipDistrict}
                        onChange={(val) => {
                          setVipDistrict(val);
                          setVipCity('');
                        }}
                        options={getDistricts(vipState)}
                        placeholder={vipState ? "Search your district..." : "Select a State first"}
                        disabled={!vipState}
                      />
                    </div>

                    {/* City Selection */}
                    <div className="relative group">
                      <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">City / Taluka</label>
                      <input
                        type="text"
                        value={vipCity}
                        onChange={e => setVipCity(e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium placeholder-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none"
                        placeholder="e.g. Surat City"
                        autoComplete="off"
                      />
                      {vipDistrict && vipCity.length > 0 && (
                        <div className="absolute z-50 left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-48 overflow-y-auto hidden group-focus-within:block">
                          {getCities(vipState, vipDistrict).filter(c => c.toLowerCase().includes(vipCity.toLowerCase())).length > 0 ? (
                            getCities(vipState, vipDistrict).filter(c => c.toLowerCase().includes(vipCity.toLowerCase())).map(c => (
                              <div
                                key={c}
                                className="px-4 py-2 hover:bg-yellow-50 dark:hover:bg-gray-700 cursor-pointer text-gray-800 dark:text-gray-200"
                                onMouseDown={() => setVipCity(c)}
                              >
                                {c}
                              </div>
                            ))
                          ) : (
                            <div className="px-4 py-2 text-gray-400 text-sm">No matches found</div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">Ward Number (Optional)</label>
                      <input
                        type="text"
                        value={vipWard}
                        onChange={e => setVipWard(e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium placeholder-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none"
                        placeholder="e.g. Ward 12"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button onClick={handleVipBack} className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-300 p-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800">Back</button>
                      <button onClick={handleVipNext} className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-xl font-bold">Next</button>
                    </div>
                  </div>
                )}

                {/* STEP 3: PERSONAL */}
                {vipStep === 3 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <UserIcon className="w-5 h-5 text-yellow-500" /> Personal Details
                    </h3>
                    <div>
                      <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">Full Name</label>
                      <input
                        type="text"
                        value={vipName}
                        onChange={e => setVipName(e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-yellow-500 outline-none"
                      />
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-1 relative z-20">
                        <PremiumDatePicker
                          label="Date of Birth"
                          value={vipDob}
                          onChange={handleVipDobChange}
                        />
                      </div>
                      <div className="w-24">
                        <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">Age</label>
                        <input
                          type="text"
                          value={vipAge}
                          readOnly
                          className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-gray-100 dark:bg-gray-800 text-gray-500 font-medium cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">Email Address</label>
                      <input
                        type="email"
                        value={vipEmail}
                        onChange={e => setVipEmail(e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-yellow-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">Password</label>
                      <input
                        type="password"
                        value={vipPassword}
                        onChange={e => setVipPassword(e.target.value)}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-yellow-500 outline-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button onClick={handleVipBack} className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-300 p-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800">Back</button>
                      <button onClick={handleVipNext} className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white p-3 rounded-xl font-bold">Next</button>
                    </div>
                  </div>
                )}

                {/* STEP 4: VERIFICATION */}
                {vipStep === 4 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-yellow-500" /> Identity Verification
                    </h3>
                    <p className="text-sm text-gray-500">Government ID is mandatory for verification.</p>

                    <div
                      onClick={() => vipFileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${vipIdProof ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-gray-300 dark:border-gray-700 hover:border-yellow-500'}`}
                    >
                      {vipIdProof ? (
                        <>
                          <CheckCircle className="w-10 h-10 text-green-500 mb-2" />
                          <p className="font-bold text-green-600">Document Uploaded</p>
                          <p className="text-xs text-gray-400">Click to change</p>
                        </>
                      ) : (
                        <>
                          <Upload className="w-10 h-10 text-gray-400 mb-2" />
                          <p className="font-semibold text-gray-700 dark:text-gray-300">Upload ID Proof</p>
                          <p className="text-xs text-gray-500">JPG, PNG or PDF (Max 5MB)</p>
                        </>
                      )}
                      <input ref={vipFileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleVipFileChange} />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button onClick={handleVipBack} className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 p-3 rounded-xl font-semibold">Back</button>
                      <button
                        onClick={handleVipSubmit}
                        disabled={loading || !vipIdProof}
                        className="flex-1 bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white p-3 rounded-xl font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Submit Application'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}

        </div>

        {/* Footer (Terms) */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950/50 text-center border-t border-gray-100 dark:border-gray-800">
          <div className="flex justify-center items-center gap-2 text-gray-400 text-xs mb-1">
            <Shield className="w-3 h-3" />
            <span className="font-semibold">Secure Authentication</span>
          </div>
          <p className="text-[10px] text-gray-400 max-w-xs mx-auto">
            By continuing, you agree to our Terms of Service & Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;