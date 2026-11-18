import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import api from '../services/api';

export default function CreateRecordModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    record_code: `INSA-DS-${Math.floor(2026100 + Math.random() * 899)}`,
    title: '',
    category: 'Network Telemetry',
    source_node: 'AA-CORE-GW-01',
    classification: 'INTERNAL',
    status: 'FILTERED',
    payload_summary: '',
    record_size_kb: 512.5,
    threat_score: 45,
  });
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/datasets/', formData);
      onSuccess();
      onClose();
    } catch (err) {
      alert(JSON.stringify(err.response?.data || 'Failed to ingest dataset record.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-emerald-400" />
            Ingest New Dataset Stream
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Record Code</label>
              <input
                type="text"
                required
                value={formData.record_code}
                onChange={(e) => setFormData({ ...formData, record_code: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="Network Telemetry">Network Telemetry</option>
                <option value="Threat Intelligence">Threat Intelligence</option>
                <option value="DNS Anomaly Feed">DNS Anomaly Feed</option>
                <option value="Endpoint Audit Logs">Endpoint Audit Logs</option>
                <option value="Critical Infrastructure">Critical Infrastructure</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Dataset Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Backbone BGP Anomaly Stream #088"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Classification</label>
              <select
                value={formData.classification}
                onChange={(e) => setFormData({ ...formData, classification: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="INTERNAL">INTERNAL</option>
                <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                <option value="TOP_SECRET">TOP_SECRET</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Threat Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.threat_score}
                onChange={(e) => setFormData({ ...formData, threat_score: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Size (KB)</label>
              <input
                type="number"
                step="0.1"
                value={formData.record_size_kb}
                onChange={(e) =>
                  setFormData({ ...formData, record_size_kb: Number(e.target.value) })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Payload Summary</label>
            <textarea
              rows="2"
              required
              placeholder="Technical summary of filtered indicators..."
              value={formData.payload_summary}
              onChange={(e) => setFormData({ ...formData, payload_summary: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              {saving ? 'Saving...' : 'Ingest Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
