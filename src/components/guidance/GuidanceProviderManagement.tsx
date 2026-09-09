import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Award,
  Clock,
  Mail,
  ShieldCheck,
  Search,
  CheckCircle2,
  X,
} from 'lucide-react';
import { guidanceApi } from '../../lib/api.ts';
import { GuidanceProvider } from '../../types.ts';

export const GuidanceProviderManagement: React.FC = () => {
  const [providers, setProviders] = useState<GuidanceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<GuidanceProvider | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [expertise, setExpertise] = useState('');
  const [department, setDepartment] = useState('Engineering & Cloud Architecture');
  const [bio, setBio] = useState('');
  const [availability, setAvailability] = useState('Mon - Fri, 2:00 PM - 5:00 PM UTC');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadProviders = async () => {
    setLoading(true);
    try {
      const res = await guidanceApi.list();
      setProviders(res.guidanceProviders || []);
    } catch (err: any) {
      console.warn('Failed to load guidance providers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const openCreateModal = () => {
    setEditingProvider(null);
    setName('');
    setEmail('');
    setTitle('');
    setExpertise('');
    setDepartment('Engineering & Cloud Architecture');
    setBio('');
    setAvailability('Mon - Fri, 2:00 PM - 5:00 PM UTC');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const openEditModal = (p: GuidanceProvider) => {
    setEditingProvider(p);
    setName(p.name);
    setEmail(p.email);
    setTitle(p.title);
    setExpertise(p.expertise);
    setDepartment(p.department || 'Engineering & Cloud Architecture');
    setBio(p.bio || '');
    setAvailability(p.availability || 'Mon - Fri, 2:00 PM - 5:00 PM UTC');
    setStatus(p.status);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !title.trim() || !expertise.trim()) {
      setFeedback({ type: 'error', text: 'Please fill in name, email, title, and expertise.' });
      return;
    }
    setSubmitting(true);
    try {
      if (editingProvider) {
        await guidanceApi.update(editingProvider.id, {
          name: name.trim(),
          email: email.trim(),
          title: title.trim(),
          expertise: expertise.trim(),
          department: department.trim(),
          bio: bio.trim() || null,
          availability: availability.trim(),
          status,
        });
        setFeedback({ type: 'success', text: `Guidance provider "${name}" updated successfully!` });
      } else {
        await guidanceApi.create({
          name: name.trim(),
          email: email.trim(),
          title: title.trim(),
          expertise: expertise.trim(),
          department: department.trim(),
          bio: bio.trim(),
          availability: availability.trim(),
          status,
        });
        setFeedback({
          type: 'success',
          text: `Guidance provider "${name}" added to institution directory!`,
        });
      }
      setShowModal(false);
      loadProviders();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save guidance provider.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, providerName: string) => {
    if (!confirm(`Are you sure you want to remove ${providerName}?`)) return;
    try {
      await guidanceApi.delete(id);
      setFeedback({ type: 'success', text: `Guidance provider ${providerName} removed.` });
      loadProviders();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete provider.' });
    }
  };

  const handleToggleStatus = async (p: GuidanceProvider) => {
    const nextStatus = p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await guidanceApi.update(p.id, { status: nextStatus });
      loadProviders();
    } catch (err: any) {
      alert(err.message || 'Failed to update status.');
    }
  };

  const filtered = providers.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.expertise.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin-Appointed Mentors</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
            Institutional Guidance Providers & Mentors
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
            Manage subject-matter advisors and guidance providers available to trainees for doubt
            resolution, technical direction, and specialized career pathways.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-white/10 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Guidance Provider</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-white/40 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter mentors by name, specialization, or department..."
          className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-indigo-400"
        />
      </div>

      {/* Providers Grid */}
      {loading ? (
        <div className="p-8 text-center text-xs text-white/40 rounded-3xl bg-white/5 border border-white/10 animate-pulse">
          Loading guidance providers...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white/5 border border-white/10 text-white">
          <Users className="w-8 h-8 text-white/30 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-white">No guidance providers found</h3>
          <p className="text-xs text-white/50 mt-1">
            Click &quot;Add Guidance Provider&quot; to appoint advisors for trainee consultations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-xl flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold text-lg flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
                    {p.name[0]}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(p)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border cursor-pointer transition-colors ${
                      p.status === 'ACTIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                        : 'bg-white/10 text-white/50 border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {p.status}
                  </button>
                </div>

                <h3 className="text-sm font-bold text-white truncate">{p.name}</h3>
                <div className="text-xs text-indigo-300 font-mono mt-0.5">{p.title}</div>
                <div className="text-[11px] text-white/50 mt-0.5">{p.department}</div>

                <div className="mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-white/80 space-y-1">
                  <div>
                    <span className="text-white/40">Domain: </span>
                    <span className="font-semibold text-white">{p.expertise}</span>
                  </div>
                  <div className="truncate">
                    <span className="text-white/40">Email: </span>
                    <span className="font-mono text-white/90">{p.email}</span>
                  </div>
                  {p.availability && (
                    <div className="truncate">
                      <span className="text-white/40">Hours: </span>
                      <span className="text-emerald-300 font-medium">{p.availability}</span>
                    </div>
                  )}
                </div>

                {p.bio && (
                  <p className="text-[11px] text-white/60 mt-3 line-clamp-2 leading-relaxed">
                    {p.bio}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="text-[10px] text-white/40 font-mono">
                  {p.doubtsCount || 0} doubts handled
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 transition-colors"
                    title="Edit mentor"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id, p.name)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 transition-colors"
                    title="Delete mentor"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0c0d12]/95 border border-white/15 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">
                {editingProvider ? 'Edit Guidance Provider' : 'Add New Guidance Provider'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-xl text-white/40 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Elena Vance"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena.vance@capacityconnect.org"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Title / Designation</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Principal Cloud Architect"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Enterprise Systems"
                    className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Core Expertise Areas</label>
                <input
                  type="text"
                  required
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  placeholder="Distributed Systems, Multi-Cloud Governance, Resilience"
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">
                  Availability / Consultation Office Hours
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="Mon-Thu, 3:00 PM - 6:00 PM UTC"
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Bio / Profile Overview</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Brief background on advisor credentials and domain experience..."
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-white/70 font-semibold mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-indigo-400"
                >
                  <option value="ACTIVE" className="bg-[#12141c]">ACTIVE (Open for trainee consultations)</option>
                  <option value="INACTIVE" className="bg-[#12141c]">INACTIVE (Hidden from consultation directory)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-white/60 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingProvider ? 'Update Provider' : 'Create Provider'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
