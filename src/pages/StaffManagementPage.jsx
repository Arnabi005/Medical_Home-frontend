import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  UserPlus,
  Stethoscope,
  Building,
  HeartPulse,
  Search,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  Power,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchStaff,
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
} from '../api/client';

const ROLE_OPTIONS = [
  { value: 'DOCTOR', label: 'Doctor / Specialist', icon: Stethoscope, badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  { value: 'RECEPTIONIST', label: 'Receptionist / Front Desk', icon: Building, badge: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  { value: 'NURSE', label: 'Registered Nurse (RN)', icon: HeartPulse, badge: 'bg-teal-100 text-teal-800 border-teal-200' },
  { value: 'ADMIN', label: 'Hospital Administrator', icon: ShieldCheck, badge: 'bg-neonrose-50 text-neonrose-700 border-neonrose-200' },
];

export default function StaffManagementPage() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';

  const [staff, setStaff] = useState([]);
  const [meta, setMeta] = useState({ total: 0, doctors: 0, receptionists: 0, nurses: 0, admins: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DOCTOR',
    department: 'Cardiology',
    licenseNumber: '',
    specialization: '',
    qualification: 'MBBS, MD',
    experienceYears: '0',
    consultationFee: '500',
    availableTimeStart: '09:00',
    availableTimeEnd: '17:00',
    slotDurationMinutes: '30',
  });

  const loadStaff = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await fetchStaff({ role: roleFilter || undefined, search: search || undefined });
      setStaff(res.data || []);
      setMeta(res.meta || { total: 0, doctors: 0, receptionists: 0, nurses: 0, admins: 0 });
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load staff accounts.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, [roleFilter, search, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-neonrose-200 p-8 text-center max-w-xl mx-auto my-10 shadow-lg">
        <div className="w-14 h-14 bg-neonrose-50 border border-neonrose-200 text-neonrose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Administrator Access Required</h2>
        <p className="text-sm text-slate-600 mt-2">
          Only an authenticated Hospital Administrator can add or manage Doctors, Receptionists, and Nurses.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/login"
            style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold shadow-xs"
          >
            Sign In as Admin
          </Link>
          <Link
            to="/"
            className="px-4 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 hover:bg-sky-50 text-sm font-semibold"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setFormError('Please fill in Name, Email, and Password.');
      return;
    }
    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        department: formData.department.trim(),
      };
      if (formData.role === 'DOCTOR') {
        if (formData.licenseNumber.trim()) payload.licenseNumber = formData.licenseNumber.trim();
        payload.specialization = formData.specialization.trim() || formData.department.trim();
        payload.qualification = formData.qualification.trim() || 'MBBS, MD';
        payload.experienceYears = Number(formData.experienceYears) || 0;
        payload.consultationFee = Number(formData.consultationFee) || 500;
        payload.availableTimeStart = formData.availableTimeStart || '09:00';
        payload.availableTimeEnd = formData.availableTimeEnd || '17:00';
        payload.slotDurationMinutes = Number(formData.slotDurationMinutes) || 30;
      }
      const res = await createStaffMember(payload);
      setStatusMessage({ type: 'success', text: res.message || 'Staff account created!' });
      setShowAddModal(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'DOCTOR',
        department: 'Cardiology',
        licenseNumber: '',
        specialization: '',
        qualification: 'MBBS, MD',
        experienceYears: '0',
        consultationFee: '500',
        availableTimeStart: '09:00',
        availableTimeEnd: '17:00',
        slotDurationMinutes: '30',
      });
      loadStaff();
    } catch (err) {
      setFormError(err.message || 'Failed to create staff member.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (member) => {
    try {
      await updateStaffMember(member.id, { isActive: !member.isActive });
      setStatusMessage({
        type: 'success',
        text: `${member.name} has been ${member.isActive ? 'deactivated' : 'activated'}.`,
      });
      loadStaff();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update status.' });
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Permanently delete ${member.role} account for ${member.name} (${member.email})?`)) return;
    try {
      await deleteStaffMember(member.id);
      setStatusMessage({ type: 'success', text: `Deleted account for ${member.name}.` });
      loadStaff();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete staff account.' });
    }
  };

  const getBadgeClass = (role) => ROLE_OPTIONS.find((r) => r.value === role)?.badge || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-lightblue-200">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-xl bg-neonrose-50 border border-neonrose-200 text-neonrose-600 flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Staff &amp; Role Management</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Administrator console to add, activate, or remove Doctors, Receptionists, and Nurses in MongoDB
          </p>
        </div>

        <button
          onClick={() => {
            setFormError('');
            setShowAddModal(true);
          }}
          style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-sky-600 hover:bg-sky-500 shadow-md shadow-sky-600/25 transition-all"
        >
          <UserPlus className="w-4 h-4 mr-1.5 text-white" />
          <span className="text-white font-bold">Add Staff Member</span>
        </button>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-neonrose-50 border-neonrose-200 text-neonrose-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-current opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-sky-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Doctors</p>
          <p className="text-2xl font-black text-sky-700 mt-1">{meta.doctors}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-cyan-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Receptionists</p>
          <p className="text-2xl font-black text-cyan-700 mt-1">{meta.receptionists}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-teal-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Nurses</p>
          <p className="text-2xl font-black text-teal-700 mt-1">{meta.nurses}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-neonrose-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">Administrators</p>
          <p className="text-2xl font-black text-neonrose-600 mt-1">{meta.admins}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-sky-200 p-4 flex flex-col sm:flex-row gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by staff name, email, or department..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-sky-500"
        >
          <option value="">All Staff Roles</option>
          <option value="DOCTOR">Doctors</option>
          <option value="RECEPTIONIST">Receptionists</option>
          <option value="NURSE">Nurses</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>

      {/* Staff List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-sky-100 p-5 h-32 skeleton-shimmer" />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <div className="bg-white/90 rounded-2xl border border-sky-200 p-8 text-center text-slate-500 text-sm">
          No staff members found matching your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((member) => (
            <div
              key={member.id}
              className="bg-white/90 backdrop-blur-md rounded-2xl border border-sky-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate">
                    <h3 className="text-base font-bold text-slate-900 truncate">{member.name}</h3>
                    <p className="text-xs text-slate-500 truncate">{member.email}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border shrink-0 ${getBadgeClass(member.role)}`}>
                    {member.role}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  Department: <strong className="text-slate-800">{member.department || 'General'}</strong>
                </p>
                {member.role === 'DOCTOR' && member.doctorProfile && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 text-[11px] text-slate-600 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sky-900 truncate">
                        {member.doctorProfile.qualification || 'MBBS, MD'}
                      </span>
                      <span className="font-mono text-[10px] text-sky-700 shrink-0">
                        {member.doctorProfile.licenseNumber}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Exp: <strong className="text-slate-800">{member.doctorProfile.experienceYears ?? 0} yrs</strong></span>
                      <span>Fee: <strong className="text-slate-800">₹{member.doctorProfile.consultationFee ?? 0}</strong></span>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      OPD: {member.doctorProfile.availableTimeStart || '09:00'} – {member.doctorProfile.availableTimeEnd || '17:00'} ({member.doctorProfile.slotDurationMinutes || 30} min slots)
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-sky-100 flex items-center justify-between text-xs">
                <span className={`inline-flex items-center font-semibold ${member.isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                  <span className={`w-2 h-2 rounded-full mr-1.5 ${member.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  {member.isActive ? 'Active' : 'Disabled'}
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(member)}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg border border-sky-200 text-sky-700 hover:bg-sky-50 font-semibold transition-colors"
                    title={member.isActive ? 'Deactivate account' : 'Activate account'}
                  >
                    <Power className="w-3.5 h-3.5 mr-1" />
                    {member.isActive ? 'Disable' : 'Enable'}
                  </button>
                  {member.id !== user.id && (
                    <button
                      type="button"
                      onClick={() => handleDelete(member)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-neonrose-600 hover:bg-neonrose-50 transition-colors"
                      title="Delete staff account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-lightblue-200 text-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-lightblue-100">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-sky-600" />
                <h3 className="text-base font-bold text-slate-900">Add Hospital Staff Member</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-neonrose-50 border border-neonrose-200 text-neonrose-700 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))}
                  className="w-full px-3 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
                >
                  <option value="DOCTOR">Doctor / Specialist</option>
                  <option value="RECEPTIONIST">Receptionist / Front Desk</option>
                  <option value="NURSE">Registered Nurse (RN)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Dr. Sarah Jenkins, MD"
                  className="w-full px-3 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData((p) => ({ ...p, department: e.target.value }))}
                  placeholder="e.g. Cardiology, Front Desk, ICU"
                  className="w-full px-3 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Login Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="e.g. doctor@medicore.hospital"
                  className="w-full px-3 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3 pr-10 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {formData.role === 'DOCTOR' && (
                <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-200/80 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                    Doctor Profile Details (Saved to doctor_profiles)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">License No.</label>
                      <input
                        type="text"
                        value={formData.licenseNumber}
                        onChange={(e) => setFormData((p) => ({ ...p, licenseNumber: e.target.value }))}
                        placeholder="Auto if blank"
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Qualification</label>
                      <input
                        type="text"
                        value={formData.qualification}
                        onChange={(e) => setFormData((p) => ({ ...p, qualification: e.target.value }))}
                        placeholder="MBBS, MD"
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Specialization</label>
                      <input
                        type="text"
                        value={formData.specialization}
                        onChange={(e) => setFormData((p) => ({ ...p, specialization: e.target.value }))}
                        placeholder="Defaults to Department name"
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Experience (yrs)</label>
                      <input
                        type="number"
                        min={0}
                        value={formData.experienceYears}
                        onChange={(e) => setFormData((p) => ({ ...p, experienceYears: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Fee (₹)</label>
                      <input
                        type="number"
                        min={0}
                        value={formData.consultationFee}
                        onChange={(e) => setFormData((p) => ({ ...p, consultationFee: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Start Time</label>
                      <input
                        type="time"
                        value={formData.availableTimeStart}
                        onChange={(e) => setFormData((p) => ({ ...p, availableTimeStart: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">End Time</label>
                      <input
                        type="time"
                        value={formData.availableTimeEnd}
                        onChange={(e) => setFormData((p) => ({ ...p, availableTimeEnd: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end space-x-2 border-t border-lightblue-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
                  className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  <span className="text-white font-bold">{submitting ? 'Creating...' : 'Create Staff Account'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
