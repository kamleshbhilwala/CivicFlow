import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { UserRole, VIPCategory } from '../types';

interface VIPBadgeProps {
    role: UserRole;
    category?: VIPCategory;
    showCategory?: boolean;
}

const VIPBadge: React.FC<VIPBadgeProps> = ({ role, category, showCategory = true }) => {
    if (role !== UserRole.VIP_VERIFIED) return null;

    return (
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 text-black px-2.5 py-0.5 rounded-full shadow-lg shadow-yellow-500/20" title="Government Verified Account">
            <ShieldCheck className="w-3 h-3 text-black drop-shadow-sm" />
            {showCategory && category && (
                <span className="text-[10px] font-extrabold uppercase tracking-wide drop-shadow-sm">
                    {category}
                </span>
            )}
        </div>
    );
};

export default VIPBadge;
