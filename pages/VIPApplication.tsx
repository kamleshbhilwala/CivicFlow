import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, VIPCategory, VerificationStatus } from '../types';
import { Shield, Upload, CheckCircle, AlertCircle, Loader, ArrowLeft, Building2, MapPin, Phone } from 'lucide-react';

const VIPApplication: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const navigate = useNavigate();
    const idProofInputRef = useRef<HTMLInputElement>(null);

    // Form State
    const [vipCategory, setVipCategory] = useState<VIPCategory>(VIPCategory.OTHER);
    const [designation, setDesignation] = useState('');
    const [department, setDepartment] = useState('');
    const [location, setLocation] = useState('');
    const [contact, setContact] = useState('');
    const [idProof, setIdProof] = useState<string | null>(null);

    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleIdProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setMessage({ type: 'error', text: "Document size must be less than 5MB" });
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setIdProof(reader.result as string);
                setMessage(null); // Clear errors
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!user) {
            navigate('/');
            return;
        }

        if (!designation || !location || !idProof || !contact) {
            setMessage({ type: 'error', text: "Please fill all required fields and upload ID proof." });
            return;
        }

        setIsLoading(true);
        try {
            await updateProfile({
                role: UserRole.VIP_PENDING,
                verificationStatus: VerificationStatus.PENDING,
                vipDetails: {
                    category: vipCategory,
                    designation,
                    department,
                    location,
                    idProof: idProof,
                    contactNumber: contact,
                    submissionDate: new Date().toISOString()
                }
            });
            setMessage({ type: 'success', text: "Your verification request has been submitted successfully." });
            setTimeout(() => navigate('/profile'), 2000);
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: "Submission failed. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) {
        navigate('/');
        return null;
    }

    // If already pending or verified, show status
    if (user.role === UserRole.VIP_PENDING) {
        return (
            <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
                <div className="bg-gray-900/50 p-8 rounded-3xl border border-white/10 max-w-md text-center space-y-4">
                    <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto text-orange-500">
                        <Loader className="w-8 h-8 animate-spin" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Verification Pending</h2>
                    <p className="text-gray-400">Your application is currently under review. passes usually take 24-48 hours to process.</p>
                    <button onClick={() => navigate('/profile')} className="text-primary-400 hover:text-white font-semibold">Return to Profile</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-black/90">
            <div className="max-w-3xl mx-auto">

                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" /> Back
                </button>

                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-yellow-500/20 rounded-2xl border border-yellow-500/30 text-yellow-500">
                        <Shield className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Official Verification</h1>
                        <p className="text-gray-400">Apply for a VIP Badge to represent your authority.</p>
                    </div>
                </div>

                <div className="glass-card bg-gray-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Category */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-300">Authority Type</label>
                                <select
                                    value={vipCategory}
                                    onChange={(e) => setVipCategory(e.target.value as VIPCategory)}
                                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl p-3.5 text-white focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all"
                                >
                                    {Object.values(VIPCategory).map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Designation */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-300">Designation *</label>
                                <div className="relative">
                                    <Building2 className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-500" />
                                    <input
                                        type="text"
                                        value={designation}
                                        onChange={(e) => setDesignation(e.target.value)}
                                        placeholder="e.g. Ward Officer"
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-xl pl-10 pr-4 py-3.5 text-white focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Department */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-300">Department</label>
                                <input
                                    type="text"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    placeholder="e.g. Water Supply"
                                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl p-3.5 text-white focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all"
                                />
                            </div>

                            {/* Location */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-300">Jurisdiction / Office Location *</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-500" />
                                    <input
                                        type="text"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="e.g. Zone 4, Ahmedabad"
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-xl pl-10 pr-4 py-3.5 text-white focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-300">Official Contact Number *</label>
                            <div className="relative">
                                <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-500" />
                                <input
                                    type="tel"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    placeholder="e.g. +91 9876543210"
                                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl pl-10 pr-4 py-3.5 text-white focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all"
                                    required
                                />
                            </div>
                        </div>

                        {/* ID Proof */}
                        <div className="space-y-2 pt-2">
                            <label className="text-sm font-semibold text-gray-300">Government ID Proof Upload *</label>
                            <div
                                onClick={() => idProofInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer group ${idProof ? 'border-green-500/50 bg-green-500/5' : 'border-gray-700 hover:border-yellow-500/50 hover:bg-gray-800/50'
                                    }`}
                            >
                                {idProof ? (
                                    <div className="space-y-2">
                                        <div className="w-12 h-12 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto">
                                            <CheckCircle className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-green-400">Document Selected</p>
                                            <p className="text-xs text-green-500/70">Click to change</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="w-12 h-12 bg-gray-800 text-gray-400 rounded-full flex items-center justify-center mx-auto group-hover:bg-yellow-500/20 group-hover:text-yellow-500 transition-colors">
                                            <Upload className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-300 group-hover:text-white">Click to upload ID Card</p>
                                            <p className="text-xs text-gray-500">Supports JPG, PNG (Max 5MB)</p>
                                        </div>
                                    </div>
                                )}
                                <input
                                    ref={idProofInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleIdProofChange}
                                />
                            </div>
                        </div>

                        {/* Error/Success Message */}
                        {message && (
                            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${message.type === 'success'
                                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                : 'bg-red-500/10 border-red-500/20 text-red-400'
                                }`}>
                                {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                <span className="font-medium text-sm">{message.text}</span>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 bg-gradient-to-r from-yellow-600 to-yellow-800 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold rounded-xl shadow-lg shadow-yellow-900/30 hover:shadow-yellow-600/20 transform hover:-translate-y-0.5 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
                                {isLoading ? 'Submitting Application...' : 'Submit Verification Request'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VIPApplication;
