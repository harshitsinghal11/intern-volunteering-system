'use client';

import { useState } from 'react';
import { updateApplicationStatus } from '@/src/actions/admin-actions';

export default function AdminView({ initialApplications, adminName }: { initialApplications: any[], adminName: string }) {
  const [apps, setApps] = useState(initialApplications);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');

  // Handle Approve/Reject triggers locally to update the UI instantly
  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateApplicationStatus(id, status);
      setApps(prev => prev.map(app => app.id === id ? { ...app, status } : app));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // 1. Calculate Real Metrics
  const total = apps.length;
  const pending = apps.filter(app => app.status === 'pending').length;
  const approved = apps.filter(app => app.status === 'approved').length;
  const rejected = apps.filter(app => app.status === 'rejected').length;

  // 2. Extract Unique States for the filter dropdown
  const uniqueStates = Array.from(new Set(apps.map(app => app.state).filter(Boolean)));

  // 3. Filter Logic
  const filteredApps = apps.filter(app => {
    const matchesSearch = app.full_name.toLowerCase().includes(search.toLowerCase()) || app.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesState = stateFilter === 'all' || app.state === stateFilter;
    return matchesSearch && matchesStatus && matchesState;
  });

  // 4. Analytics Data Calculations
  const stateCounts: { [key: string]: number } = {};
  apps.forEach(app => { if (app.state) stateCounts[app.state] = (stateCounts[app.state] || 0) + 1; });

  return (
    <div className="py-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Welcome back, {adminName}</h2>
        <p className="text-gray-600">Here is the real-time overview of NayePankh volunteer applications.</p>
      </div>

      {/* Metrics Counters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"><h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Applications</h3><p className="text-4xl font-bold mt-2 text-gray-900">{total}</p></div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"><h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Pending Review</h3><p className="text-4xl font-bold mt-2 text-yellow-600">{pending}</p></div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"><h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Approved</h3><p className="text-4xl font-bold mt-2 text-green-600">{approved}</p></div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"><h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Rejected</h3><p className="text-4xl font-bold mt-2 text-red-600">{rejected}</p></div>
      </div>

      {/* Analytics Visualization Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Status Distribution Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="text-gray-800 font-bold mb-4">Application Status Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Approved ({approved})</span><span>{total ? Math.round((approved/total)*100) : 0}%</span></div>
              <div className="w-full bg-gray-100 h-3 rounded-full"><div className="bg-green-500 h-3 rounded-full" style={{ width: `${total ? (approved/total)*100 : 0}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Pending ({pending})</span><span>{total ? Math.round((pending/total)*100) : 0}%</span></div>
              <div className="w-full bg-gray-100 h-3 rounded-full"><div className="bg-yellow-500 h-3 rounded-full" style={{ width: `${total ? (pending/total)*100 : 0}%` }}></div></div>
            </div>
          </div>
        </div>

        {/* Geographic Distribution Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="text-gray-800 font-bold mb-4">Top Applications By State</h3>
          <div className="space-y-3">
            {Object.entries(stateCounts).slice(0, 3).map(([state, count]) => (
              <div key={state} className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{state}</span>
                <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-bold">{count}</span>
              </div>
            ))}
            {Object.keys(stateCounts).length === 0 && <p className="text-gray-400 text-sm py-4 text-center">No geographical data available yet.</p>}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-xl border text-black border-gray-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          className="w-full md:w-1/3 p-2.5 border border-gray-200 rounded-lg text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex w-full md:w-auto gap-4">
          <select className="p-2.5 border border-gray-200 rounded-lg text-sm bg-white w-full md:w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select className="p-2.5 border border-gray-200 rounded-lg text-sm bg-white w-full md:w-40" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
            <option value="all">All States</option>
            {uniqueStates.map(state => <option key={state} value={state}>{state}</option>)}
          </select>
        </div>
      </div>

      {/* Applications Data Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Volunteer</th>
                <th className="px-6 py-4">Region</th>
                <th className="px-6 py-4">Skills</th>
                <th className="px-6 py-4">Resume</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50/70 transition">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{app.full_name}</p>
                    <p className="text-xs text-gray-400">{app.email} • {app.phone}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{app.city}, {app.state}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {app.skills?.map((skill: string, i: number) => (
                        <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-md font-medium">{skill}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <a href={app.resume_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-medium inline-flex items-center">
                      View Resume
                    </a>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      app.status === 'approved' ? 'bg-green-50 text-green-700' : 
                      app.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                    }`}>{app.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {app.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleStatusChange(app.id, 'approved')} className="text-black bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition">Approve</button>
                        <button onClick={() => handleStatusChange(app.id, 'rejected')} className="text-black bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition">Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredApps.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400 font-medium">No records found matching your active filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}