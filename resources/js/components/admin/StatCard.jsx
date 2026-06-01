import React from 'react';

export default function StatCard({ title, value, subtext, icon, iconBg }) {
    return (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className={`p-3.5 rounded-xl text-2xl shrink-0 ${iconBg}`}>
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
                <h3 className="text-xl md:text-2xl font-black text-gray-800 mt-1 truncate">{value}</h3>
                <p className="text-xs text-gray-500 mt-1 truncate">{subtext}</p>
            </div>
        </div>
    );
}