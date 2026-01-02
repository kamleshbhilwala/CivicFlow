import React, { useEffect, useState } from 'react';
import { getComplaints, updateComplaintStatus, deleteComplaint } from '../services/storageService';
import { generateComplaintPdf } from '../services/pdfGenerator';
import { ComplaintData, ComplaintStatus, ComplaintType } from '../types';
import { FileText, Calendar, ChevronDown, CheckCircle, Clock, Send, Search, MapPin, Trash2, Filter, Download, AlertTriangle, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState<ComplaintData[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    setComplaints(getComplaints());
  }, []);

  const handleStatusChange = (id: string, newStatus: ComplaintStatus) => {
    updateComplaintStatus(id, newStatus);
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
  };

  const handleDelete = (id: string) => {
    setShowDeleteModal(id);
  };

  const confirmDelete = () => {
    if (showDeleteModal) {
      deleteComplaint(showDeleteModal);
      setComplaints(prev => prev.filter(c => c.id !== showDeleteModal));
      setShowDeleteModal(null);
      showToast("Complaint deleted successfully.", 'success');
    }
  };

  const handleDownload = async (complaint: ComplaintData) => {
    setIsDownloading(complaint.id);
    showToast("PDF downloading...", 'info');
    try {
      await generateComplaintPdf(complaint);
      updateComplaintStatus(complaint.id, ComplaintStatus.DOWNLOADED);
      setComplaints(prev => prev.map(c => c.id === complaint.id ? { ...c, status: ComplaintStatus.DOWNLOADED } : c));
    } catch (e) {
      console.error(e);
      showToast("Something went wrong. Please try again.", 'error');
    } finally {
      setIsDownloading(null);
    }
  };

  const showToast = (text: string, type: 'success' | 'error' | 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesFilter = filterType === 'ALL' || c.type === filterType;
    const matchesSearch = c.generatedLetter.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.locationDetails?.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: ComplaintStatus) => {
    switch (status) {
      case ComplaintStatus.RESOLVED: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case ComplaintStatus.SUBMITTED: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case ComplaintStatus.DOWNLOADED: return 'bg-amber-500/10 text-amber-500 border-amber-500/20'; // Yellow/Amber for Downloaded
      default: return 'bg-slate-700/50 text-slate-400 border-slate-600/50';
    }
  };

  // Empty State
  if (complaints.length === 0) {
    return (
      <div className="text-center py-32 animate-fade-in min-h-[60vh] flex flex-col items-center justify-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative bg-[#1e293b]/80 backdrop-blur-md p-12 rounded-3xl border border-slate-700 max-w-lg w-full shadow-2xl">
          <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-slate-700">
            <FileText className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">{t('dashboard.empty')}</h3>
          <p className="text-slate-400 mb-8">{t('dashboard.createFirst')}</p>
          <Link
            to="/create"
            className="inline-flex px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all font-semibold items-center gap-2 group"
          >
            {t('nav.newComplaint')}
            <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-20">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Your Complaints</h1>
          <p className="text-slate-400 text-sm">Track and manage your civic complaints effectively.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Filter Dropdown */}
          <div className="relative group/filter z-20">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-[#1e293b] border border-slate-700 rounded-lg text-slate-300 hover:text-white hover:border-slate-600 transition-all min-w-[160px] justify-between text-sm font-medium">
              <span className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5" />
                <span>{filterType === 'ALL' ? 'All Categories' : filterType}</span>
              </span>
              <ChevronDown className="w-4 h-4" />
            </button>

            <div className="absolute right-0 mt-2 w-56 bg-[#0f172a] border border-slate-800 rounded-xl shadow-xl hidden group-hover/filter:block p-1">
              <button onClick={() => setFilterType('ALL')} className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-800 transition-colors ${filterType === 'ALL' ? 'text-blue-400' : 'text-slate-300'}`}>
                All Categories
              </button>
              {Object.values(ComplaintType).map((type) => (
                <button key={type} onClick={() => setFilterType(type)} className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-800 transition-colors ${filterType === type ? 'text-blue-400' : 'text-slate-300'}`}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative group w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-x-0 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-slate-300 transition-colors z-10" />
            <input
              type="text"
              placeholder="Search by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-[#1e293b] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-600 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none w-full sm:w-64 text-sm transition-all"
            />
          </div>
        </div>
      </div>

      {/* Complaint Cards Grid */}
      <div className="space-y-4">
        {filteredComplaints.map((c) => (
          <div key={c.id} className="group bg-[#1e293b]/70 backdrop-blur-sm border border-slate-800 p-5 rounded-2xl hover:border-blue-500/30 hover:shadow-lg hover:bg-[#1e293b] transition-all duration-300 flex flex-col md:flex-row gap-6 relative overflow-visible">

            {/* Left Info: Category & Date */}
            <div className="flex-grow space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                  {c.type}
                </span>
                <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                  <Calendar className="w-3 h-3" />
                  {new Date(c.dateCreated).toLocaleDateString()}
                </div>
                {c.locationDetails?.city && (
                  <div className="flex items-center gap-1 text-slate-400 text-xs font-medium border-l border-slate-700 pl-3">
                    <MapPin className="w-3 h-3" />
                    {c.locationDetails.city}
                  </div>
                )}
              </div>

              <h3 className="text-base font-medium text-slate-200 leading-relaxed font-sans line-clamp-2 md:line-clamp-1 group-hover:text-blue-200 transition-colors">
                {c.generatedLetter.slice(0, 150)}{c.generatedLetter.length > 150 ? '...' : ''}
              </h3>
            </div>

            {/* Right Actions */}
            <div className="flex items-center justify-between md:justify-end gap-4 min-w-[240px] border-t md:border-t-0 md:border-l border-slate-700/50 pt-4 md:pt-0 md:pl-6">

              {/* Status Badge */}
              <div className={`px-4 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(c.status || ComplaintStatus.DRAFT)}`}>
                {c.status ? t(`status.${c.status.toLowerCase()}`, c.status) : t('status.draft')}
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(c)}
                  disabled={isDownloading === c.id}
                  className="p-2 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                  title="Download Letter"
                >
                  {isDownloading === c.id ? <Clock className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                </button>

                {c.image && (
                  <div className="relative group/img">
                    <button className="p-2 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                      <Eye className="w-4 h-4" />
                    </button>
                    <img
                      src={c.image}
                      alt="Preview"
                      className="absolute bottom-full right-0 w-32 h-32 object-cover rounded-lg border border-slate-600 shadow-xl opacity-0 group-hover/img:opacity-100 pointer-events-none transition-opacity z-50 mb-2"
                    />
                  </div>
                )}

                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-slate-700 p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-500 mb-2">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Delete Complaint?</h3>
            </div>
            <p className="text-slate-400 text-sm">
              This action cannot be undone. Are you sure you want to permanently delete this record?
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors text-sm shadow-lg shadow-red-900/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[100] animate-fade-in-up">
          <div className={`px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-semibold text-sm border backdrop-blur-xl ${toastMessage.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
            toastMessage.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
            }`}>
            {toastMessage.type === 'success' && <CheckCircle className="w-4 h-4" />}
            {toastMessage.type === 'error' && <AlertTriangle className="w-4 h-4" />}
            {toastMessage.type === 'info' && <Clock className="w-4 h-4" />}
            {toastMessage.text}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;