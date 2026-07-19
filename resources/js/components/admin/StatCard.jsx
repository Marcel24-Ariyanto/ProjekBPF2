import React from 'react';

export default function StatCard({ title, value, subtext, icon, iconBg }) {
    return (
        // 1. Mengubah items-start menjadi items-stretch
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-stretch gap-4">
            <div className={`p-3.5 rounded-xl text-2xl shrink-0 ${iconBg} flex items-center justify-center`}>
                {icon}
            </div>
            <div className="min-w-0 flex flex-col justify-between">
                <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
                </div>
                <div>
                    <h3 className="text-xl md:text-lg font-black text-gray-800 mt-1 truncate">{value}</h3>
                    {subtext && <p className="text-xs text-gray-500 mt-1 truncate">{subtext}</p>}
                </div>
            </div>
        </div>
    );
}