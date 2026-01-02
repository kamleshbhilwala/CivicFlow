import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Mail, MessageCircle, Heart, Shield, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FooterProps {
  onOpenChat: () => void;
}

const Footer: React.FC<FooterProps> = ({ onOpenChat }) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#f8fafc] text-slate-600 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 resize-none">

          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">C</div>
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                CIVIC FLOW
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
              Don't just ignore the pothole or the broken streetlight. Use AI to draft a formal, government-style complaint letter in seconds.
            </p>
            <div className="flex items-center gap-4">
              <SocialLink href="https://github.com/Meet9924" icon={<Github className="w-5 h-5" />} />
              <SocialLink href="https://www.instagram.com/im_meetzz" icon={<Instagram className="w-5 h-5" />} />
              <SocialLink href="https://mail.google.com/mail/?view=cm&fs=1&to=meetbhilvala19@gmail.com" icon={<Mail className="w-5 h-5" />} />
              <SocialLink href="https://www.linkedin.com/in/meetbhilvala" icon={<Linkedin className="w-5 h-5" />} />
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Platform</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link to="/" className="hover:text-blue-600 transition-colors">Home</Link></li>
              <li><Link to="/create" className="hover:text-blue-600 transition-colors">New Complaint</Link></li>
              <li><button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">How It Works</button></li>
              <li><button onClick={onOpenChat} className="hover:text-blue-600 transition-colors">Contact</button></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link to="/privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-blue-600 transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/cookies" className="hover:text-blue-600 transition-colors">Cookie Policy</Link></li>
              <li className="flex items-center gap-2 text-slate-400">
                <Shield className="w-4 h-4" /> Security
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-wider">Contact</h4>
            <div className="space-y-4">
              {/* Live Chat Card */}
              <button
                onClick={onOpenChat}
                className="w-full bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-400 hover:bg-slate-50 transition-all duration-300 group text-left flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">Live Chat Support</div>
                    <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                      Available 24/7 AI
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
              </button>

              {/* Email Card */}
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=meetbhilvala19@gmail.com"
                target="_blank"
                rel="noreferrer"
                className="w-full bg-slate-50 p-4 rounded-xl border border-slate-200/60 hover:border-slate-300 hover:bg-white transition-all duration-300 text-left flex items-center gap-3"
              >
                <Mail className="w-5 h-5 text-slate-400" />
                <span className="font-semibold text-sm text-slate-700">meetbhilvala19@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#f1f5f9] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            &copy; {currentYear} Civic Flow. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200">
            <span>Built for Citizens</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span className="text-slate-300 mx-1">•</span>
            <span>IN</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const SocialLink: React.FC<{ href: string; icon: React.ReactNode }> = ({ href, icon }) => (
  <a
    href={href}
    className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all duration-300"
    target="_blank"
    rel="noreferrer"
  >
    {icon}
  </a>
);

export default Footer;