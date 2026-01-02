import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, User } from '../contexts/AuthContext';
import { userService } from '../services/userService';
import { UserRole, VerificationStatus, VIPCategory } from '../types';
import { Shield, Users, CheckCircle, XCircle, Search, Trash2, Award, FileText, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [users, setUsers] = useState<User[]>([]);
    const [activeTab, setActiveTab] = useState<'all' | 'requests'>('requests');
    const [searchQuery, setSearchQuery] = useState('');
    const [showToast, setShowToast] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        // Security Check
        if (!user || user.role !== UserRole.ADMIN) {
            navigate('/');
            return;
        }

        loadUsers();
    }, [user]);

    const loadUsers = () => {
        setUsers(userService.getAllUsers());
    };

    const handleApprove = (userId: string) => {
        userService.updateUserStatus(userId, {
            role: UserRole.VIP_VERIFIED,
            badgeEnabled: true,
            verificationStatus: VerificationStatus.APPROVED
        });
        loadUsers();
        triggerToast("Verification Approved. VIP badge activated.", 'success');
    };

    const handleReject = (userId: string) => {
        userService.updateUserStatus(userId, {
            role: UserRole.USER,
            badgeEnabled: false,
            verificationStatus: VerificationStatus.REJECTED
        });
        loadUsers();
        triggerToast("Verification Rejected.", 'error');
    };

    const handleRemoveBadge = (userId: string) => {
        userService.updateUserStatus(userId, {
            role: UserRole.USER,
            badgeEnabled: false,
            verificationStatus: VerificationStatus.PENDING // or just reset
        });
        loadUsers();
        triggerToast("VIP Status Removed.", 'error');
    };

    const handleDeleteUser = (userId: string) => {
        if (window.confirm("Are you sure you want to delete this user? This cannot be undone.")) {
            userService.deleteUser(userId);
            loadUsers();
            triggerToast("User Deleted.", 'success');
        }
    };

    const triggerToast = (text: string, type: 'success' | 'error') => {
        setShowToast({ text, type });
        setTimeout(() => setShowToast(null), 3000);
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.phone?.includes(searchQuery);

        if (activeTab === 'requests') {
            return matchesSearch && u.role === UserRole.VIP_PENDING;
        }
        return matchesSearch;
    });

    return (
        <div className="min-h-screen pb-20 pt-24 px-4 sm:px-6 lg:px-8">
            {/* Toast */}
            {showToast && (
                <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in">
                    <div className={`px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-bold text-sm border backdrop-blur-xl ${showToast.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                        {showToast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        {showToast.text}
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-red-600/20 rounded-2xl border border-red-500/30">
                            <Shield className="w-8 h-8 text-red-500" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                            <p className="text-gray-400">CivicFlow Control Panel</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 px-4 py-2 bg-red-900/10 border border-red-900/30 rounded-full text-red-400 text-sm font-bold animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Secure Admin Session
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col md:flex-row gap-4 justify-between bg-gray-900/40 p-2 rounded-2xl border border-white/5 backdrop-blur-sm">
                    <div className="flex p-1 bg-gray-900 rounded-xl relative">
                        <button
                            onClick={() => setActiveTab('requests')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all relative z-10 ${activeTab === 'requests' ? 'text-black bg-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            VIP Pending <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">{users.filter(u => u.role === UserRole.VIP_PENDING).length}</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all relative z-10 ${activeTab === 'all' ? 'text-black bg-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            All Users <span className="ml-2 px-2 py-0.5 bg-gray-700 text-white text-xs rounded-full">{users.length}</span>
                        </button>
                    </div>

                    <div className="relative group flex-grow max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-gray-200 outline-none focus:border-red-500 transition-all font-medium"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="grid gap-4">
                    {filteredUsers.length === 0 ? (
                        <div className="text-center py-20 bg-gray-900/30 rounded-3xl border border-white/5">
                            <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-400">No users found</h3>
                        </div>
                    ) : (
                        filteredUsers.map(u => (
                            <div key={u.id} className="glass-card p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex flex-col md:flex-row gap-6 items-start md:items-center justify-between group">

                                {/* User Info */}
                                <div className="flex items-center gap-4">
                                    <div className="relative group cursor-pointer transition-transform hover:scale-105">
                                        {u.avatar ? (
                                            <img
                                                src={u.avatar}
                                                alt={u.name}
                                                className="w-12 h-12 rounded-full object-cover border-2 border-gray-700 shadow-lg"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 border-2 border-gray-600 flex items-center justify-center shadow-lg">
                                                <span className="text-white font-bold text-lg">
                                                    {u.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                        {u.role === UserRole.VIP_VERIFIED && (
                                            <div className="absolute -top-1 -right-1 bg-yellow-400 text-black p-0.5 rounded-full border-2 border-gray-900 shadow-md">
                                                <Award className="w-3 h-3" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg font-bold text-white">{u.name}</h3>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide border ${u.role === UserRole.ADMIN ? 'bg-red-500/20 text-red-500 border-red-500/30' :
                                                u.role === UserRole.VIP_VERIFIED ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' :
                                                    u.role === UserRole.VIP_PENDING ? 'bg-orange-500/20 text-orange-500 border-orange-500/30' :
                                                        'bg-gray-800 text-gray-400 border-gray-700'
                                                }`}>
                                                {u.role === UserRole.VIP_PENDING ? 'Pending Review' : u.role}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-400 space-y-0.5">
                                            <p>{u.email || u.phone}</p>
                                            {u.vipDetails && (
                                                <p className="text-primary-400 font-semibold">{u.vipDetails.category} • {u.vipDetails.location}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* VIP Details Section (If Pending/Verified) */}
                                {u.vipDetails && (
                                    <div className="bg-gray-900/50 p-4 rounded-xl border border-white/5 text-sm w-full md:w-3/5 mt-4 md:mt-0">
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                                            <div>
                                                <span className="block text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-1">Jurisdiction</span>
                                                <span className="text-gray-200 font-medium">{u.vipDetails.city}, {u.vipDetails.district}</span>
                                                <span className="block text-gray-500 text-xs">{u.vipDetails.state} {u.vipDetails.ward ? `(Ward ${u.vipDetails.ward})` : ''}</span>
                                            </div>
                                            <div>
                                                <span className="block text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-1">Personal</span>
                                                <span className="text-gray-200 font-medium">Age: {u.vipDetails.age}</span>
                                                <span className="block text-gray-500 text-xs">DOB: {new Date(u.vipDetails.dob).toLocaleDateString()}</span>
                                            </div>
                                            <div>
                                                <span className="block text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-1">Contact</span>
                                                <span className="text-gray-200 font-medium truncate block max-w-full" title={u.email}>{u.email}</span>
                                                <span className="block text-gray-500 text-xs">{u.phone || 'No phone'}</span>
                                            </div>
                                            <div>
                                                <span className="block text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-1">Authority</span>
                                                <div className="inline-flex items-center gap-1 bg-yellow-900/30 text-yellow-500 border border-yellow-700/50 px-2 py-0.5 rounded text-xs font-bold">
                                                    <Award className="w-3 h-3" /> {u.vipDetails.category}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                                            <div className="text-xs text-gray-500">
                                                Submitted: {new Date(u.vipDetails.submissionDate).toLocaleString()}
                                            </div>
                                            {u.vipDetails.idProof ? (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            const idProof = u.vipDetails?.idProof;
                                                            if (!idProof) {
                                                                triggerToast("ID proof not available.", 'error');
                                                                return;
                                                            }

                                                            let urlToOpen: string | null = null;

                                                            if (typeof idProof === 'string') {
                                                                if (idProof.startsWith('http') || idProof.startsWith('data:')) {
                                                                    urlToOpen = idProof;
                                                                } else {
                                                                    // Fallback if it's a blob URL string that might have been revoked, 
                                                                    // but here we just try to open it.
                                                                    urlToOpen = idProof;
                                                                }
                                                            } else if (idProof instanceof File || idProof instanceof Blob) {
                                                                urlToOpen = URL.createObjectURL(idProof);
                                                            }

                                                            if (urlToOpen) {
                                                                window.open(urlToOpen, '_blank');
                                                            } else {
                                                                triggerToast("Could not open ID proof.", 'error');
                                                            }
                                                        }}
                                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-medium transition-colors border border-gray-700 cursor-pointer"
                                                    >
                                                        <FileText className="w-3 h-3" /> View ID
                                                    </button>
                                                    <a
                                                        href={typeof u.vipDetails.idProof === 'string' ? u.vipDetails.idProof : '#'}
                                                        download={`ID_${u.name.replace(/\s+/g, '_')}`}
                                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-primary-400 rounded-lg text-xs font-medium transition-colors border border-gray-700"
                                                        onClick={(e) => {
                                                            if (typeof u.vipDetails?.idProof !== 'string') {
                                                                // If it's a file object, we might need manual handling, but standard anchor download usually requires a string URL.
                                                                // For now, let's just let it attempt, or preventing default if invalid.
                                                                const idProof = u.vipDetails?.idProof;
                                                                if (idProof instanceof File || idProof instanceof Blob) {
                                                                    e.preventDefault();
                                                                    const url = URL.createObjectURL(idProof);
                                                                    const a = document.createElement('a');
                                                                    a.href = url;
                                                                    a.download = `ID_${u.name.replace(/\s+/g, '_')}`;
                                                                    a.click();
                                                                    URL.revokeObjectURL(url);
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        <Download className="w-3 h-3" /> Download
                                                    </a>
                                                </div>
                                            ) : <span className="text-gray-500 text-xs">No document uploaded</span>}
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex flex-wrap items-center gap-3">
                                    {u.role === UserRole.VIP_PENDING && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(u.id)}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold text-sm shadow-lg shadow-green-900/20 transition-all flex items-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" /> Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(u.id)}
                                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg font-bold text-sm border border-gray-700 transition-all flex items-center gap-2"
                                            >
                                                <XCircle className="w-4 h-4" /> Reject
                                            </button>
                                        </>
                                    )}

                                    {u.role === UserRole.VIP_VERIFIED && (
                                        <button
                                            onClick={() => handleRemoveBadge(u.id)}
                                            className="px-4 py-2 bg-yellow-900/20 hover:bg-yellow-900/40 text-yellow-500 border border-yellow-700/50 rounded-lg font-bold text-sm transition-all"
                                        >
                                            Revoke Badge
                                        </button>
                                    )}

                                    {u.role !== UserRole.ADMIN && (
                                        <button
                                            onClick={() => handleDeleteUser(u.id)}
                                            className="p-2.5 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                            title="Delete User"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
