import React, { useEffect, useState } from 'react';
import { UserCheck, Save, KeyRound, ShieldCheck } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { fetchMyStaffProfile, saveMyStaffProfile } from '../services/staffApi';

export function MyProfilePage({ onUserNameUpdated }) {
  const { showAlert } = useAlertConfirm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    qualification: '',
    experience: '',
    bio: '',
    address: '',
    emergencyContact: '',
    bloodGroup: '',
    dateOfBirth: '',
    bankAccountHolder: '',
    bankLast4: '',
    panNumber: '',
    aadhaarLast4: '',
    newPassword: ''
  });

  useEffect(() => {
    setLoading(true);
    fetchMyStaffProfile()
      .then((data) => {
        setProfile(data);
        setForm({
          name: data.name || '',
          phone: data.phone || '',
          qualification: data.qualification || '',
          experience: data.experience || '',
          bio: data.bio || '',
          address: data.address || '',
          emergencyContact: data.emergencyContact || '',
          bloodGroup: data.bloodGroup || '',
          dateOfBirth: data.dateOfBirth || '',
          bankAccountHolder: data.bankAccountHolder || '',
          bankLast4: data.bankLast4 || '',
          panNumber: data.panNumber || '',
          aadhaarLast4: data.aadhaarLast4 || '',
          newPassword: ''
        });
      })
      .catch((err) => showAlert(err.message, 'danger'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.newPassword.trim()) {
        delete payload.newPassword;
      }
      const res = await saveMyStaffProfile(payload);
      setProfile(res.data);
      setForm((prev) => ({ ...prev, newPassword: '' }));
      onUserNameUpdated?.(res.data.name);
      showAlert(res.message, 'success');
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="bento-card p-10 rounded-[26px] text-center text-xs text-stone-500 font-semibold">Loading your profile...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Header Banner */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/15 border border-teal-400/25 text-teal-200 text-[11px] font-bold">
            <UserCheck className="w-3.5 h-3.5" /> {profile?.empCode || 'STAFF'} • {profile?.role}
          </span>
          <h1 className="text-xl font-display font-extrabold mt-2">{profile?.name}</h1>
          <p className="text-xs text-teal-100/80">{profile?.email} • {profile?.dept}</p>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/12 text-xs">
          <span className="text-teal-200/80 block text-[10px] uppercase font-bold">HR Assigned Designation</span>
          <strong className="text-sm">{profile?.designation || profile?.role}</strong>
        </div>
      </div>

      {/* Editable Profile & Personal Details */}
      <div className="bento-card p-6 sm:p-8 rounded-[26px] space-y-5 text-xs">
        <h2 className="text-base font-display font-extrabold text-stone-900 border-b border-stone-100 pb-3">
          Update Profile &amp; Add Remaining Personal Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Full Name *</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Mobile Number *</label>
            <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Date of Birth</label>
            <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Blood Group</label>
            <input type="text" placeholder="e.g. B+" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Emergency Contact</label>
            <input type="text" placeholder="+91 98XXX-XXXXX" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Qualification</label>
            <input type="text" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Experience</label>
            <input type="text" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Bank Account Holder</label>
            <input type="text" value={form.bankAccountHolder} onChange={(e) => setForm({ ...form, bankAccountHolder: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Bank Account Last 4 Digits</label>
            <input type="text" maxLength={8} placeholder="e.g. 4821" value={form.bankLast4} onChange={(e) => setForm({ ...form, bankLast4: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">PAN Number</label>
            <input type="text" placeholder="ABCDE1234F" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 uppercase" />
          </div>
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Aadhaar Last 4 Digits</label>
            <input type="text" maxLength={8} placeholder="e.g. 9012" value={form.aadhaarLast4} onChange={(e) => setForm({ ...form, aadhaarLast4: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="font-semibold text-stone-700 block mb-1">Residential Address</label>
            <input type="text" placeholder="House No, Street, City, PIN" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="font-semibold text-stone-700 block mb-1">About / Bio</label>
            <textarea rows={2} placeholder="Brief teaching or department background..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200" />
          </div>
        </div>

        {/* Optional Password Update */}
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="font-bold text-stone-800 flex items-center gap-1.5 mb-1">
              <KeyRound className="w-3.5 h-3.5 text-teal-700" /> Change Login Password (Optional)
            </label>
            <input
              type="password"
              minLength={6}
              placeholder="Leave blank to keep existing password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200"
            />
          </div>
          <div className="text-[11px] text-stone-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <span>Your Employee ID, Role, and Salary are managed by School Admin/HR; personal, bank, KYC, and password updates save directly to MongoDB.</span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-teal-300" /> {saving ? 'Saving...' : 'Save My Profile'}
          </button>
        </div>
      </div>
    </form>
  );
}
