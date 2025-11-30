import React from 'react';
import { Briefcase, Mail, Hash, Calendar, User } from 'lucide-react';

export default function Profile({ user }) {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-32 flex items-center justify-center">
        <div className="bg-white p-2 rounded-full translate-y-8 shadow-md">
          <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center text-blue-600 text-4xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
      <div className="p-8 pt-12 text-center mt-4">
        <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
        <p className="text-gray-500 capitalize font-medium">{user.role}</p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          <InfoCard icon={Hash} label="Employee ID" value={user.employeeId || 'N/A'} />
          <InfoCard icon={Mail} label="Email" value={user.email} />
          <InfoCard icon={Briefcase} label="Department" value={user.department || 'General'} />
          <InfoCard icon={Calendar} label="Joined" value={new Date().toLocaleDateString()} />
        </div>
      </div>
    </div>
  );
}

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="p-4 bg-gray-50 rounded-lg flex items-center gap-3 border border-gray-100">
    <div className="bg-white p-2 rounded-md shadow-sm text-blue-600"><Icon size={20} /></div>
    <div><p className="text-xs text-gray-500 uppercase font-semibold">{label}</p><p className="font-medium text-gray-800">{value}</p></div>
  </div>
);