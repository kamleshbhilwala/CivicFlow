import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Droplets, Lightbulb, Truck, ArrowRight, CheckCircle2, FileText, Send, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

const Home: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCreateClick = () => {
    if (user) {
      navigate('/create');
    } else {
      openAuthModal();
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      el.classList.add('opacity-0', 'translate-y-10', 'transition-all', 'duration-700');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-32">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center text-center px-4">
        {/* Background glow effect */}
        <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

        {/* Floating Particles (CSS only simple effect) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full opacity-50 animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-purple-400 rounded-full opacity-30 animate-pulse delay-700"></div>
        </div>

        <div className="max-w-4xl mx-auto space-y-10 animate-fade-in-up z-10">

          {/* Badge */}
          <div className="hero-badge flex items-center justify-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            AI-Powered Civic Action
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            {t('home.heroTitlePart1')} <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-blue-500 to-cyan-400">
              {t('home.heroTitlePart2')}
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {t('home.heroSubtext')}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
            <button
              onClick={handleCreateClick}
              className="btn-primary group"
            >
              {t('btn.create')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary"
            >
              {t('nav.howItWorks')}
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section - Floating Glass Cards */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard number="2,547" label={t('home.stats.projects')} icon={<FileText className="w-6 h-6 text-blue-400" />} />
          <StatCard number="89K" label={t('home.stats.citizens')} icon={<Users className="w-6 h-6 text-purple-400" />} />
          <StatCard number="1,234" label={t('home.stats.resolved')} icon={<CheckCircle2 className="w-6 h-6 text-emerald-400" />} />
          <StatCard number="98%" label={t('home.stats.satisfaction')} icon={<AlertTriangle className="w-6 h-6 text-amber-400" />} />
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 space-y-16 animate-on-scroll">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-100">
            {t('home.features.title')}
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            {t('home.features.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<AlertTriangle className="w-8 h-8" />}
            title={t('home.features.road.title')}
            desc={t('home.features.road.desc')}
            color="from-amber-500/20 to-orange-500/20 text-amber-500"
          />
          <FeatureCard
            icon={<Droplets className="w-8 h-8" />}
            title={t('home.features.water.title')}
            desc={t('home.features.water.desc')}
            color="from-blue-500/20 to-cyan-500/20 text-blue-500"
          />
          <FeatureCard
            icon={<Lightbulb className="w-8 h-8" />}
            title={t('home.features.light.title')}
            desc={t('home.features.light.desc')}
            color="from-yellow-500/20 to-amber-500/20 text-yellow-500"
          />
          <FeatureCard
            icon={<Truck className="w-8 h-8" />}
            title={t('home.features.garbage.title')}
            desc={t('home.features.garbage.desc')}
            color="from-emerald-500/20 to-green-500/20 text-emerald-500"
          />
        </div>
      </section>

      {/* How it works - Step Process */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 animate-on-scroll pb-20">
        <div className="glass-panel p-8 md:p-16 text-center space-y-16 relative overflow-hidden">
          {/* Background decorative blob */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10"></div>

          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">{t('home.howItWorks.title')}</h2>
            <p className="text-slate-400 text-lg">{t('home.howItWorks.subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>

            <Step
              number="1"
              title={t('home.howItWorks.step1.title')}
              desc={t('home.howItWorks.step1.desc')}
              icon={<AlertTriangle className="w-6 h-6" />}
            />
            <Step
              number="2"
              title={t('home.howItWorks.step2.title')}
              desc={t('home.howItWorks.step2.desc')}
              icon={<FileText className="w-6 h-6" />}
            />
            <Step
              number="3"
              title={t('home.howItWorks.step3.title')}
              desc={t('home.howItWorks.step3.desc')}
              icon={<Send className="w-6 h-6" />}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

// Components
const StatCard: React.FC<{ number: string; label: string; icon: React.ReactNode }> = ({ number, label, icon }) => (
  <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl flex items-center gap-5 hover:bg-slate-800/60 transition-all duration-300 group">
    <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-700 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <div className="text-left">
      <div className="text-3xl font-bold text-slate-100 tracking-tight">{number}</div>
      <div className="text-slate-400 text-sm font-medium uppercase tracking-wide">{label}</div>
    </div>
  </div>
);

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; desc: string; color: string }> = ({ icon, title, desc, color }) => (
  <div className="glass-card flex flex-col items-start text-left hover:border-blue-500/30 group">
    <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-100 mb-3">{title}</h3>
    <p className="text-slate-400 leading-relaxed text-sm mb-6 flex-grow">{desc}</p>

    <div className="w-full pt-4 border-t border-slate-700/50 flex items-center text-blue-400 font-semibold text-sm opacity-80 group-hover:opacity-100 transition-opacity">
      Learn more <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
    </div>
  </div>
);

const Step: React.FC<{ number: string; title: string; desc: string; icon: React.ReactNode }> = ({ number, title, desc, icon }) => (
  <div className="relative flex flex-col items-center group z-10">
    <div className="w-24 h-24 bg-slate-900 border border-slate-700 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(59,130,246,0.15)] group-hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] group-hover:-translate-y-2 transition-all duration-500 relative">
      <div className="absolute inset-0 rounded-full border border-blue-500/30 animate-pulse"></div>
      <span className="text-blue-400">
        {icon}
      </span>
      <div className="absolute -top-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
        {number}
      </div>
    </div>
    <h3 className="font-bold text-xl mb-3 text-slate-100">{title}</h3>
    <p className="text-slate-400 leading-relaxed max-w-xs mx-auto text-sm">{desc}</p>
  </div>
);

export default Home;