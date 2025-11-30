import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle, Clock, FileBarChart, LogOut, Calendar as CalendarIcon, List, Loader2 } from 'lucide-react';
import { api } from '../api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

export default function EmployeeDashboard({ user }) {
  const [history, setHistory] = useState([]);
  const [todayRec, setTodayRec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); 

  const fetchData = async () => {
    try {
      const data = await api.getMyHistory();
      setHistory(Array.isArray(data) ? data : []);
      const today = new Date().toDateString();
      setTodayRec(data.find(r => new Date(r.date).toDateString() === today));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAttendance = async (type) => {
    try {
      if (type === 'in') await api.checkIn();
      else await api.checkOut();
      fetchData();
    } catch (e) { alert(e.message); }
  };

  const stats = useMemo(() => {
    const month = new Date().getMonth();
    const currentMonthData = history.filter(d => new Date(d.date).getMonth() === month);
    return {
      present: currentMonthData.filter(d => d.status === 'present').length,
      late: currentMonthData.filter(d => d.status === 'late').length,
      hours: currentMonthData.reduce((acc, curr) => acc + (curr.totalHours || 0), 0).toFixed(1)
    };
  }, [history]);

  const renderCalendar = () => {
    const today = new Date();
    const days = eachDayOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
    return (
      <div className="grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="text-center text-xs font-bold text-gray-400 py-1">{d}</div>)}
        {days.map(day => {
          const record = history.find(r => isSameDay(new Date(r.date), day));
          return (
            <div key={day.toString()} className={`h-20 border rounded p-1 flex flex-col justify-between ${record ? (record.status==='present'?'bg-green-50 border-green-200':'bg-yellow-50 border-yellow-200') : 'bg-white'}`}>
              <span className="text-xs font-bold text-gray-600">{format(day, 'd')}</span>
              {record && <span className="text-[10px] uppercase font-bold text-green-700">{record.status}</span>}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border shadow-sm flex justify-between"><div><p className="text-sm text-gray-500">Days Present</p><h3 className="text-2xl font-bold">{stats.present}</h3></div><CheckCircle className="text-green-500"/></div>
        <div className="bg-white p-6 rounded-xl border shadow-sm flex justify-between"><div><p className="text-sm text-gray-500">Late</p><h3 className="text-2xl font-bold">{stats.late}</h3></div><Clock className="text-yellow-500"/></div>
        <div className="bg-white p-6 rounded-xl border shadow-sm flex justify-between"><div><p className="text-sm text-gray-500">Hours</p><h3 className="text-2xl font-bold">{stats.hours}</h3></div><FileBarChart className="text-blue-500"/></div>
      </div>

      <div className="bg-white rounded-xl border p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Today's Action</h2>
        <div className="flex justify-center gap-8">
            {!todayRec ? (
                <button onClick={() => handleAttendance('in')} className="w-32 h-32 rounded-full bg-blue-600 text-white shadow-lg hover:scale-105 transition flex flex-col items-center justify-center"><CheckCircle size={32}/><span className="font-bold">Check In</span></button>
            ) : !todayRec.checkOutTime ? (
                <button onClick={() => handleAttendance('out')} className="w-32 h-32 rounded-full bg-red-500 text-white shadow-lg hover:scale-105 transition flex flex-col items-center justify-center"><LogOut size={32}/><span className="font-bold">Check Out</span></button>
            ) : (
                <div className="w-32 h-32 rounded-full bg-gray-100 border-4 flex flex-col items-center justify-center text-gray-400"><CheckCircle size={32}/><span className="font-bold">Done</span></div>
            )}
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between">
            <span className="font-semibold">Attendance History</span>
            <div className="flex bg-white rounded border">
                <button onClick={()=>setViewMode('table')} className={`p-1 ${viewMode==='table'?'text-blue-600 bg-blue-50':''}`}><List size={16}/></button>
                <button onClick={()=>setViewMode('calendar')} className={`p-1 ${viewMode==='calendar'?'text-blue-600 bg-blue-50':''}`}><CalendarIcon size={16}/></button>
            </div>
        </div>
        <div className="p-4">
            {viewMode === 'table' ? (
                <table className="w-full text-sm text-left"><thead className="text-gray-500 border-b"><tr><th className="p-2">Date</th><th className="p-2">Status</th><th className="p-2">Hours</th></tr></thead>
                <tbody>{history.slice(0,5).map(r=><tr key={r._id} className="border-b"><td className="p-2">{new Date(r.date).toLocaleDateString()}</td><td className="p-2">{r.status}</td><td className="p-2">{r.totalHours?.toFixed(2)}</td></tr>)}</tbody></table>
            ) : renderCalendar()}
        </div>
      </div>
    </div>
  );
}