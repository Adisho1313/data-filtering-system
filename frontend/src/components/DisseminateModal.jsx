import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import api from '../services/api';

export default function DisseminateModal({ dataset, onClose, onSuccess }) {
  const [targetUnit, setTargetUnit] = useState('National CERT Operations');
  const [channel, setChannel] = useState('SECURE_API_STREAM');
  const [exportFormat, setExportFormat] = useState('JSON');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!dataset) return null;

  const handleDisseminate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/datasets/${dataset.id}/disseminate/`, {
        target_unit: targetUnit,
        channel,
        export_format: exportFormat,
        notes,
      });
      onSuccess();
      onClose();
    } catch (err) {
      alert(err.response?.data?.detail || 'Dissemination failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-400" />
            Disseminate Filtered Dataset
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
          <p className="text-slate-400">
            Record: <span className="text-emerald-400 font-mono">{dataset.record_code}</span>
          </p>
          <p className="text-white font-medium">{dataset.title}</p>
          <p className="text-slate-400">
            Classification: <span className="text-amber-300">{dataset.classification}</span>
          </p>
        </div>

        <form onSubmit={handleDisseminate} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Recipient Unit</label>
            <input
              type="text"
              value={targetUnit}
              onChange={(e) => setTargetUnit(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="SECURE_API_STREAM">SECURE_API_STREAM</option>
                <option value="ENCRYPTED_REST_FEED">ENCRYPTED_REST_FEED</option>
                <option value="STIX_TAXII_BUS">STIX_TAXII_BUS</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Payload Format</label>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="JSON">JSON</option>
                <option value="CSV">CSV</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Clearance Notes</label>
            <textarea
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional dissemination audit remarks..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              {submitting ? 'Disseminating...' : 'Authorize & Disseminate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
