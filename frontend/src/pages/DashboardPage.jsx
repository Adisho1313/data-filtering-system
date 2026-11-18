import React, { useEffect, useState, useCallback } from 'react';
import {
  Shield,
  LogOut,
  Search,
  Filter,
  Download,
  Send,
  Database,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import DisseminateModal from '../components/DisseminateModal';
import CreateRecordModal from '../components/CreateRecordModal';

const CLASS_BADGES = {
  PUBLIC: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  INTERNAL: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  CONFIDENTIAL: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  TOP_SECRET: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
};

const STATUS_BADGES = {
  RAW: 'bg-slate-700/50 text-slate-300',
  FILTERED: 'bg-indigo-500/20 text-indigo-300',
  DISSEMINATED: 'bg-emerald-500/20 text-emerald-300',
  FLAGGED: 'bg-red-500/20 text-red-300',
};

export default function DashboardPage({ user, onLogout }) {
  const [datasets, setDatasets] = useState([]);
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Real-time Filter States
  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [category, setCategory] = useState('');
  const [minThreat, setMinThreat] = useState('');

  // Modals
  const [selectedForDissemination, setSelectedForDissemination] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (search) params.search = search;
      if (classification) params.classification = classification;
      if (statusFilter) params.status = statusFilter;
      if (category) params.category = category;
      if (minThreat) params.min_threat = minThreat;

      const [dsRes, anRes, logRes] = await Promise.all([
        api.get('/datasets/', { params }),
        api.get('/datasets/analytics/'),
        api.get('/dissemination-logs/'),
      ]);

      setDatasets(dsRes.data.results || []);
      setTotalCount(dsRes.data.count || 0);
      setAnalytics(anRes.data);
      setLogs((logRes.data.results || logRes.data).slice(0, 8));
    } catch (err) {
      console.error('Error loading DFDS dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, classification, statusFilter, category, minThreat]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleExport = async (fmt) => {
    try {
      const params = { export_format: fmt };
      if (search) params.search = search;
      if (classification) params.classification = classification;
      if (statusFilter) params.status = statusFilter;
      if (category) params.category = category;
      if (minThreat) params.min_threat = minThreat;

      const response = await api.get('/datasets/export-filtered/', {
        params,
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `insa_filtered_datasets.${fmt}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export filtered dataset.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this dataset record permanently?')) return;
    try {
      await api.delete(`/datasets/${id}/`);
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Only ADMIN role can delete records.');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setClassification('');
    setStatusFilter('');
    setCategory('');
    setMinThreat('');
    setPage(1);
  };

  const canModify = user.role === 'ADMIN' || user.role === 'ANALYST';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-30 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-white leading-tight">
                INSA | Data Filtering & Dissemination System
              </h1>
              <p className="text-[11px] text-slate-400">
                Real-Time Stream Filtering • RBAC Enforced ({user.department})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white">{user.username}</p>
              <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
                ROLE: {user.role}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 hover:text-red-300 text-xs text-slate-300 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Accessible Datasets (RBAC)</span>
                <Database className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-white">{analytics.total_records}</p>
              <p className="text-[11px] text-slate-500 mt-1">Scoped to {user.role} clearance</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Processed Volume</span>
                <Activity className="h-4 w-4 text-sky-400" />
              </div>
              <p className="text-2xl font-bold text-white">{analytics.total_volume_mb} MB</p>
              <p className="text-[11px] text-slate-500 mt-1">Indexed stream payload</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Avg Threat Severity</span>
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-2xl font-bold text-white">{analytics.avg_threat_score} / 100</p>
              <p className="text-[11px] text-slate-500 mt-1">Automated anomaly scoring</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Disseminated Feeds</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-white">{analytics.disseminated_count}</p>
              <p className="text-[11px] text-slate-500 mt-1">Cleared for external units</p>
            </div>
          </div>
        )}

        {/* Real-Time Multi-Criteria Filter & Export Toolbar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Filter className="h-4 w-4 text-emerald-400" />
              Real-Time Dataset Filtering Engine
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canModify && (
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ingest Dataset
                </button>
              )}
              <button
                onClick={() => handleExport('csv')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs"
              >
                <Download className="h-3.5 w-3.5 text-sky-400" />
                Export CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs"
              >
                <Download className="h-3.5 w-3.5 text-amber-400" />
                Export JSON
              </button>
              <button
                onClick={fetchAllData}
                title="Refresh Stream"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <div className="lg:col-span-2 relative">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search code, title, node, payload..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={classification}
              onChange={(e) => {
                setClassification(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="">All Classifications</option>
              <option value="PUBLIC">PUBLIC</option>
              <option value="INTERNAL">INTERNAL</option>
              <option value="CONFIDENTIAL">CONFIDENTIAL</option>
              <option value="TOP_SECRET">TOP_SECRET</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="">All Statuses</option>
              <option value="RAW">RAW</option>
              <option value="FILTERED">FILTERED</option>
              <option value="DISSEMINATED">DISSEMINATED</option>
              <option value="FLAGGED">FLAGGED</option>
            </select>

            <input
              type="number"
              placeholder="Min Threat (0-100)"
              value={minThreat}
              onChange={(e) => {
                setMinThreat(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />

            <button
              onClick={resetFilters}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg px-3 py-2 font-medium"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Main Grid: Datasets Table + Dissemination Audit Trail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Filtered Datasets ({totalCount} matching records)
              </h2>
              <span className="text-xs text-slate-400">Page {page}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Title & Category</th>
                    <th className="py-2.5 px-3">Classification</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Threat</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400">
                        Querying real-time dataset stream...
                      </td>
                    </tr>
                  ) : datasets.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400">
                        No records match your active filter criteria or RBAC role.
                      </td>
                    </tr>
                  ) : (
                    datasets.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-3 font-mono text-emerald-400 whitespace-nowrap">
                          {item.record_code}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-white">{item.title}</p>
                          <p className="text-[11px] text-slate-400">
                            {item.category} • {item.source_node} ({item.record_size_kb} KB)
                          </p>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                              CLASS_BADGES[item.classification] || ''
                            }`}
                          >
                            {item.classification}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                              STATUS_BADGES[item.status] || ''
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          <span
                            className={
                              item.threat_score >= 75
                                ? 'text-rose-400 font-bold'
                                : item.threat_score >= 45
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                            }
                          >
                            {item.threat_score}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                          {canModify && (
                            <button
                              onClick={() => setSelectedForDissemination(item)}
                              title="Disseminate Dataset"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 text-[11px]"
                            >
                              <Send className="h-3 w-3" />
                              Send
                            </button>
                          )}
                          {user.role === 'ADMIN' && (
                            <button
                              onClick={() => handleDelete(item.id)}
                              title="Delete Record"
                              className="inline-flex items-center p-1 rounded bg-rose-500/10 hover:bg-rose-500/25 text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded bg-slate-800 disabled:opacity-40 hover:bg-slate-700"
              >
                Previous
              </button>
              <span className="text-slate-400">
                Showing page {page} ({totalCount} total)
              </span>
              <button
                disabled={datasets.length < 15}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded bg-slate-800 disabled:opacity-40 hover:bg-slate-700"
              >
                Next
              </button>
            </div>
          </div>

          {/* Dissemination Audit Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white border-b border-slate-800 pb-2.5">
              Recent Dissemination Audit Trail
            </h2>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No dissemination events logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-emerald-400 font-semibold">
                        {log.dataset_code}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {log.export_format}
                      </span>
                    </div>
                    <p className="text-slate-200 font-medium">{log.target_unit}</p>
                    <p className="text-[11px] text-slate-400">
                      Via {log.channel} • By {log.disseminated_by_username || 'system'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <DisseminateModal
        dataset={selectedForDissemination}
        onClose={() => setSelectedForDissemination(null)}
        onSuccess={fetchAllData}
      />

      <CreateRecordModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchAllData}
      />
    </div>
  );
}
