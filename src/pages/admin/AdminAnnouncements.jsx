import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Globe, EyeOff, Megaphone } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

export default function AdminAnnouncements() {
  const { db, createAnnouncement, updateAnnouncement, deleteAnnouncement } = useData();
  const toast = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    message: '',
    targetRole: 'all',
    priority: 'Normal',
    status: 'Published',
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      title: '',
      message: '',
      targetRole: 'all',
      priority: 'Normal',
      status: 'Published',
    });
    setFormOpen(true);
  };

  const openEdit = (ann) => {
    setEditingId(ann.id);
    setForm({
      title: ann.title,
      message: ann.message,
      targetRole: ann.targetRole,
      priority: ann.priority,
      status: ann.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and announcement message are required.');
      return;
    }
    if (editingId) {
      updateAnnouncement(editingId, form);
      toast.success('Announcement updated.');
    } else {
      createAnnouncement(form);
      toast.success('Announcement created.');
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-navy">Manage Portal Announcements</h2>
          <p className="text-xs text-slate-500">
            Published announcements appear immediately on Trainer and Trainee dashboards.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {db.announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No Announcements Yet"
          description="Create an announcement to broadcast updates to Trainers and Trainees."
        />
      ) : (
        <div className="grid gap-4">
          {db.announcements.map((ann) => (
            <div
              key={ann.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-navy">{ann.title}</h3>
                  <StatusBadge status={ann.status} />
                  <StatusBadge status={ann.priority} />
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-beige-light text-navy capitalize">
                    Target: {ann.targetRole === 'all' ? 'All Users' : `${ann.targetRole}s`}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{ann.message}</p>
                <p className="text-xs text-slate-400">
                  {ann.createdAt} • Posted by {ann.authorName}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    const nextStatus = ann.status === 'Published' ? 'Draft' : 'Published';
                    updateAnnouncement(ann.id, { status: nextStatus });
                    toast.info(`Announcement marked as ${nextStatus}`);
                  }}
                  className="p-2 rounded-lg bg-beige-light hover:bg-beige text-navy"
                  title={ann.status === 'Published' ? 'Unpublish' : 'Publish'}
                >
                  {ann.status === 'Published' ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => openEdit(ann)}
                  className="p-2 rounded-lg text-burnt hover:bg-burnt/10"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(ann)}
                  className="p-2 rounded-lg text-crimson hover:bg-crimson/10"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Announcement' : 'Create Announcement'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Message *</label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Audience</label>
              <select
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              >
                <option value="all">All Users</option>
                <option value="trainee">Trainees Only</option>
                <option value="trainer">Trainers Only</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              >
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
            >
              {editingId ? 'Save Changes' : 'Save Announcement'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteAnnouncement(deleteTarget.id);
          toast.success('Announcement deleted.');
        }}
        title="Delete Announcement"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
      />
    </div>
  );
}
