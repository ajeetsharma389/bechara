import { FormEvent, useEffect, useState } from 'react';
import { History, Loader2, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import {
  addAdminRecord,
  AdminRecordView,
  CmsAuditEntryView,
  loadAdminRecords,
  loadCmsAuditLog,
  removeAdminRecord,
} from '../../lib/cmsService';
import { PRIMARY_OWNER_EMAIL } from '../../lib/firebase';

interface CmsAccessPanelProps {
  isOwnerAdmin: boolean;
  currentUserUid?: string;
}

export function CmsAccessPanel({ isOwnerAdmin, currentUserUid }: CmsAccessPanelProps) {
  const [admins, setAdmins] = useState<AdminRecordView[]>([]);
  const [audit, setAudit] = useState<CmsAuditEntryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [newUid, setNewUid] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [adminRows, auditRows] = await Promise.all([
        loadAdminRecords(),
        loadCmsAuditLog(),
      ]);
      setAdmins(adminRows);
      setAudit(auditRows);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load access records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await addAdminRecord(newUid, newLabel);
      setNewUid('');
      setNewLabel('');
      setStatusMsg('Co-editor access granted.');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add co-editor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (rec: AdminRecordView) => {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await removeAdminRecord(rec.uid, rec.label);
      setStatusMsg(`Removed access for ${rec.label}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not remove co-editor.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Primary Owner */}
      <div className="rounded-2xl border border-[#DCE6E2] bg-[#F4F8F6] p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#0B4639] font-semibold text-[14px]">
          <ShieldCheck className="h-4 w-4" />
          <span>Primary Owner Admin</span>
        </div>
        <p className="text-[14px] text-[#2F4640]">{PRIMARY_OWNER_EMAIL}</p>
        {currentUserUid && (
          <p className="font-mono text-[12px] text-[#516861]">Your Firebase UID: {currentUserUid}</p>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[#B9DCD0] bg-[#EAF4F0] px-4 py-3 text-[14px] text-[#0B4639]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3 text-[14px] text-[#7C4A00]">
          {errorMsg}
        </div>
      )}

      {/* Co-editors */}
      <div className="space-y-4">
        <h3 className="font-serif text-[20px] font-bold text-[#122621]">Co-editor access</h3>
        {loading ? (
          <div className="flex items-center gap-2 text-[14px] text-[#516861]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading admin list…</span>
          </div>
        ) : admins.length === 0 ? (
          <p className="text-[14px] text-[#516861]">No additional co-editors added yet.</p>
        ) : (
          <div className="divide-y divide-[#E4ECE8] rounded-xl border border-[#DCE6E2] bg-white">
            {admins.map((rec) => (
              <div key={rec.uid} className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-[14px] font-semibold text-[#122621]">{rec.label}</p>
                  <p className="font-mono text-[12px] text-[#516861]">{rec.uid}</p>
                </div>
                {isOwnerAdmin && (
                  <button
                    type="button"
                    onClick={() => void handleRemove(rec)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E2] px-3 py-1.5 text-[12px] font-medium text-[#7D4B3B] hover:bg-[#FFF0EC]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Revoke</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {isOwnerAdmin && (
          <form onSubmit={handleAddAdmin} className="rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] p-4 space-y-3">
            <p className="text-[13px] font-semibold text-[#122621] flex items-center gap-1.5">
              <UserPlus className="h-4 w-4 text-[#0D7A67]" />
              <span>Grant CMS access to another verified user</span>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Display label (e.g. Medical Editor)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                required
                className="rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2 text-[14px] text-[#122621]"
              />
              <input
                type="text"
                placeholder="Their Firebase Auth UID"
                value={newUid}
                onChange={(e) => setNewUid(e.target.value)}
                required
                className="rounded-xl border border-[#DCE6E2] bg-white px-3.5 py-2 text-[14px] font-mono text-[#122621]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#0B4639] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0D5B4B] disabled:opacity-50"
            >
              {submitting ? 'Adding…' : 'Add co-editor'}
            </button>
          </form>
        )}
      </div>

      {/* Audit Log */}
      <div className="space-y-4">
        <h3 className="font-serif text-[20px] font-bold text-[#122621] flex items-center gap-2">
          <History className="h-5 w-5 text-[#0D7A67]" />
          <span>Recent publish activity</span>
        </h3>
        {loading ? (
          <p className="text-[14px] text-[#516861]">Loading history…</p>
        ) : audit.length === 0 ? (
          <p className="text-[14px] text-[#516861]">No edits published yet.</p>
        ) : (
          <div className="divide-y divide-[#E4ECE8] rounded-xl border border-[#DCE6E2] bg-white">
            {audit.map((entry) => (
              <div key={entry.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-[14px] text-[#122621] font-medium">{entry.summary}</p>
                  <p className="font-mono text-[12px] text-[#516861]">
                    Section: {entry.sectionId} · Action: {entry.action}
                  </p>
                </div>
                <span className="font-mono text-[12px] text-[#6A827A] shrink-0">
                  {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : 'Just now'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
