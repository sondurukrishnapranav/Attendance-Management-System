import React, { useState, useEffect } from 'react';
import { Download, Users, CheckCircle, Loader2, XCircle, Trash2, PieChart as PieIcon, BarChart3, Save, Clock, AlertTriangle, RefreshCw } from 'lucide-react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); 
  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errorMsg, setErrorMsg] = useState(null);
  
  // Manual Attendance State
  const [manualForm, setManualForm] = useState({ userId: '', date: '', status: 'present' });

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // Fetch concurrently but handle failures gracefully
      const [attRes, userRes] = await Promise.allSettled([
        api.getAllAttendance(),
        api.getAllUsers()
      ]);

      if (attRes.status === 'fulfilled') setAttendance(attRes.value);
      else console.error("Attendance Fetch Failed:", attRes.reason);

      if (userRes.status === 'fulfilled') setUsers(userRes.value);
      else {
        console.error("User Fetch Failed:", userRes.reason);
        throw new Error("Could not load user list. Is Backend running?");
      }

    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- Helpers ---
  const getAttendanceForUser = (userId) => {
    return attendance.find(d => d.userId === userId && d.date.startsWith(date));
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if(!manualForm.userId || !manualForm.date) return alert("Fill all fields");
    try {
      await api.manualAttendance(manualForm);
      alert("Record Saved");
      loadData();
    } catch(err) { alert(err.message); }
  };

  const handleDeleteUser = async (id) => {
    if(window.confirm("Delete User?")) {
        await api.deleteUser(id);
        loadData();
    }
  };

  const handleRoleChange = async (id, role) => {
      await api.updateUserRole(id, role);
      loadData();
  }

  // --- Chart Data ---
  const today = new Date().toISOString().split('T')[0];
  const todayRecs = attendance.filter(d => d.date.startsWith(today));
  const statusData = [
    { name: 'Present', value: todayRecs.filter(d => d.status === 'present').length, color: '#22c55e' },
    { name: 'Late', value: todayRecs.filter(d => d.status === 'late').length, color: '#eab308' },
    { name: 'Absent', value: Math.max(0, users.length - todayRecs.length), color: '#ef4444' },
  ];

  // --- Mock Weekly Data (For Visualization) ---
  const weeklyData = [
     { name: 'Mon', present: 8, absent: 2 }, { name: 'Tue', present: 9, absent: 1 },
     { name: 'Wed', present: 10, absent: 0 }, { name: 'Thu', present: 8, absent: 2 },
     { name: 'Fri', present: 9, absent: 1 },
  ];

  const exportCSV = () => {
    const rows = users.map(u => {
        const r = getAttendanceForUser(u._id);
        return `${date},${u.name},${r?.checkInTime||'-'},${r?.checkOutTime||'-'},${r?.status||'Absent'}`;
    });
    const csv = ['Date,Name,In,Out,Status', ...rows].join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURI(csv);
    link.download = `report_${date}.csv`;
    link.click();
  };

  if (loading && users.length === 0) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-600"/></div>;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex justify-between items-center bg-white p-2 rounded-lg border shadow-sm">
        <div className="flex gap-2">
            {['overview', 'users', 'manual'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-md capitalize transition ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                {tab}
            </button>
            ))}
        </div>
        <button onClick={loadData} className="p-2 hover:bg-gray-100 rounded-full text-gray-500" title="Refresh Data"><RefreshCw size={18}/></button>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
          <AlertTriangle size={24} />
          <div><p className="font-bold">Connection Error</p><p className="text-sm">{errorMsg}</p></div>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border shadow-sm flex justify-between items-center">
               <div><p className="text-gray-500 text-sm">Present Today</p><h3 className="text-2xl font-bold">{statusData[0].value}</h3></div>
               <CheckCircle className="text-green-500" size={28} />
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm flex justify-between items-center">
               <div><p className="text-gray-500 text-sm">Total Employees</p><h3 className="text-2xl font-bold">{users.length}</h3></div>
               <Users className="text-blue-500" size={28} />
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm flex justify-between items-center">
               <div><p className="text-gray-500 text-sm">Absent</p><h3 className="text-2xl font-bold">{statusData[2].value}</h3></div>
               <XCircle className="text-red-500" size={28} />
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border shadow-sm h-72">
                <h4 className="font-semibold mb-4 text-gray-700">Status Distribution</h4>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={statusData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm h-72">
                <h4 className="font-semibold mb-4 text-gray-700">Weekly Trend</h4>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="present" fill="#3b82f6" radius={[4,4,0,0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
          </div>

          {/* Master Table */}
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-semibold text-gray-700">Daily Attendance Report</h3>
                <div className="flex gap-2">
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="border rounded px-2 py-1 text-sm"/>
                    <button onClick={exportCSV} className="bg-gray-800 text-white px-3 py-1 rounded text-sm flex items-center gap-2"><Download size={14}/> CSV</button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-gray-500 border-b">
                        <tr><th className="p-3">Employee</th><th className="p-3">In</th><th className="p-3">Out</th><th className="p-3">Status</th><th className="p-3">Details</th></tr>
                    </thead>
                    <tbody>
                        {users.map(u => {
                            if(u.role === 'manager') return null;
                            const r = getAttendanceForUser(u._id);
                            return (
                                <tr key={u._id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{u.name} <span className="text-xs text-gray-400 block">{u.employeeId}</span></td>
                                    <td className="p-3">{r?.checkInTime ? new Date(r.checkInTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</td>
                                    <td className="p-3">{r?.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${r ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {r?.status || 'Absent'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-xs text-gray-500">
                                        {r && !r.checkOutTime ? <span className="text-green-600 animate-pulse">● Active</span> : '● Offline'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden animate-in fade-in">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 font-semibold">
                    <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Role</th><th className="p-4 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y">
                    {users.map(u => (
                        <tr key={u._id} className="hover:bg-gray-50">
                            <td className="p-4 font-medium">{u.name}</td>
                            <td className="p-4 text-gray-500">{u.email}</td>
                            <td className="p-4">
                                <select value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)} className="border rounded px-2 py-1 bg-white">
                                    <option value="employee">Employee</option>
                                    <option value="manager">Manager</option>
                                </select>
                            </td>
                            <td className="p-4 text-right"><button onClick={() => handleDeleteUser(u._id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={16}/></button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}

      {/* MANUAL ENTRY TAB */}
      {activeTab === 'manual' && (
        <div className="bg-white p-8 rounded-xl border shadow-sm max-w-lg mx-auto animate-in fade-in">
            <h3 className="text-lg font-bold mb-6">Manual Attendance Adjustment</h3>
            <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Employee</label>
                    <select className="w-full border rounded p-2" value={manualForm.userId} onChange={e => setManualForm({...manualForm, userId: e.target.value})}>
                        <option value="">Select...</option>
                        {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.employeeId})</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Date</label>
                    <input type="date" className="w-full border rounded p-2" value={manualForm.date} onChange={e => setManualForm({...manualForm, date: e.target.value})}/>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select className="w-full border rounded p-2" value={manualForm.status} onChange={e => setManualForm({...manualForm, status: e.target.value})}>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="leave">Leave</option>
                        <option value="late">Late</option>
                    </select>
                </div>
                <button className="w-full bg-blue-600 text-white p-2 rounded font-bold hover:bg-blue-700 flex justify-center gap-2"><Save size={18}/> Save Record</button>
            </form>
        </div>
      )}
    </div>
  );
}