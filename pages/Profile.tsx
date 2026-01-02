import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import {
    User, Mail, Phone, Camera, Save, CheckCircle, AlertCircle,
    Loader, AtSign, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserRole, VIPCategory, VerificationStatus } from '../types';

const Profile: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form State
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [phone, setPhone] = useState('');
    const [avatar, setAvatar] = useState<string | null>(null);

    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setUsername(user.username || '');
            setPhone(user.phone || '');
            setAvatar(user.avatar || null);

            setAvatar(user.avatar || null);
        }
    }, [user]);

    // Check for changes
    useEffect(() => {
        if (!user) return;
        const hasChanges =
            name !== (user.name || '') ||
            username !== (user.username || '') ||
            phone !== (user.phone || '') ||
            avatar !== (user.avatar || null);

        setIsDirty(hasChanges);
    }, [name, username, phone, avatar, user]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                setMessage({ type: 'error', text: "Image size must be less than 2MB" });
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        if (!name.trim()) {
            setMessage({ type: 'error', text: "Name is required" });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            await updateProfile({
                name,
                username,
                phone,
                avatar: avatar || undefined
            });
            setMessage({ type: 'success', text: "Profile updated successfully!" });
            setIsDirty(false);
        } catch (error) {
            setMessage({ type: 'error', text: "Failed to update profile. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto space-y-8 animate-fade-in-up">

                {/* Header */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-gray-400 hover:text-white transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Edit Profile</h1>
                        <p className="text-gray-400">Update your personal information</p>
                    </div>
                </div>

                {/* Main Card */}
                <div className="glass-card bg-gray-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">

                    {/* Avatar Section */}
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-32 h-32 rounded-full border-4 border-gray-800 overflow-hidden shadow-xl ring-2 ring-transparent group-hover:ring-primary-500 transition-all duration-300 relative">
                                <img
                                    src={avatar || "https://ui-avatars.com/api/?name=" + name}
                                    alt={name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                    <Camera className="w-8 h-8 text-white" />
                                </div>
                            </div>
                            <div className="absolute bottom-0 right-0 bg-primary-600 p-2.5 rounded-full shadow-lg border-4 border-gray-900 group-hover:bg-primary-500 transition-colors">
                                <Camera className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <p className="mt-3 text-sm text-gray-400">Click to change photo</p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">

                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-300 ml-1">Full Name</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all hover:bg-gray-800/80"
                                    placeholder="Your full name"
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-300 ml-1">Username</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <AtSign className="h-5 w-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all hover:bg-gray-800/80"
                                    placeholder="username"
                                />
                            </div>
                        </div>

                        {/* Email (Read Only) */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-400 ml-1 flex items-center gap-2">
                                Email Address
                                <span className="text-xs font-normal px-2 py-0.5 rounded bg-gray-800 text-gray-500 border border-gray-700">Read-only</span>
                            </label>
                            <div className="relative opacity-70 cursor-not-allowed">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-500" />
                                </div>
                                <input
                                    type="email"
                                    value={user.email}
                                    readOnly
                                    className="block w-full pl-11 pr-4 py-3.5 bg-gray-900 border border-gray-800 rounded-xl text-gray-400 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-300 ml-1">Phone Number <span className="text-gray-500 font-normal">(Optional)</span></label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Phone className="h-5 w-5 text-gray-500 group-focus-within:text-primary-400 transition-colors" />
                                </div>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all hover:bg-gray-800/80"
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className={`flex items-center justify-end pt-6 transition-all duration-300 ${isDirty ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-primary-900/30 hover:shadow-primary-600/40 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                {isLoading ? "Saving Changes..." : "Save Changes"}
                            </button>
                        </div>
                    </form>

                    {/* Toast Notification */}
                    <div className={`absolute top-6 right-6 transition-all duration-300 transform ${message ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0 pointer-events-none'}`}>
                        {message && (
                            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md ${message.type === 'success'
                                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                : 'bg-red-500/10 border-red-500/20 text-red-400'
                                }`}>
                                {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                <span className="font-medium text-sm">{message.text}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* VIP Verification Section */}
                {user.role === UserRole.USER && (
                    <div className="glass-card bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-2xl animate-fade-in-up delay-100">
                        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                    <span className="bg-yellow-500/20 text-yellow-500 p-1.5 rounded-lg border border-yellow-500/30">
                                        <CheckCircle className="w-5 h-5" />
                                    </span>
                                    Get Verified
                                </h3>
                                <p className="text-gray-400 text-sm max-w-md">
                                    Are you a Government Official, MLA, or Corporator?
                                    Apply for a <span className="text-yellow-400 font-bold">VIP Badge</span> to gain official status on CivicFlow.
                                </p>
                            </div>
                            <button
                                onClick={() => navigate('/vip-apply')}
                                className="px-6 py-3 bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold rounded-xl shadow-lg border border-yellow-700/50 transition-all transform hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
                            >
                                Apply for Verification
                            </button>
                        </div>
                    </div>
                )}

                {user.role === UserRole.VIP_PENDING && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-3xl p-6 flex items-center gap-4 text-orange-400 animate-fade-in-up delay-100">
                        <Loader className="w-6 h-6 animate-spin shrink-0" />
                        <div>
                            <h4 className="font-bold text-lg">Verification Pending</h4>
                            <p className="text-sm opacity-80">Your request is currently under review by the details provided.</p>
                        </div>
                    </div>
                )}

                {user.role === UserRole.VIP_VERIFIED && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-3xl p-6 flex items-center gap-4 text-yellow-500 animate-fade-in-up delay-100">
                        <div className="p-2 bg-yellow-500/20 rounded-full">
                            <CheckCircle className="w-6 h-6 shrink-0" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg">You are a Verified Official</h4>
                            <p className="text-sm opacity-80">Thank you for serving the community. Your VIP Badge is active.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
