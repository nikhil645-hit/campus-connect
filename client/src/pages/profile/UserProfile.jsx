import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as userApi from '../../api/user.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { assetUrl } from '../../utils/assets.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function UserProfile() {
  const { id } = useParams();
  const { user: authUser, refreshUser } = useAuth();
  const profileId = id || authUser?._id;
  const readOnly = Boolean(id && id !== authUser?._id);

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: '', bio: '', branch: '', year: '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await userApi.getUser(profileId);
      setProfile(data.user);
      setStats(data.stats || null);
      if (!readOnly) {
        setForm({
          name: data.user.name,
          bio: data.user.bio || '',
          branch: data.user.branch || '',
          year: data.user.year || '',
        });
      }
    } catch {
      toast.error('Profile not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profileId) load();
  }, [profileId]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userApi.updateUser(profileId, form);
      toast.success('Profile updated');
      await load();
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setPwLoading(true);
    try {
      await userApi.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      toast.success('Password changed');
      setPw({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setPwLoading(false);
    }
  };

  const onAvatar = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setAvatarBusy(true);
    try {
      await userApi.uploadAvatar(f);
      toast.success('Photo updated');
      await load();
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setAvatarBusy(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const initials = profile.name
    ?.split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">{readOnly ? profile.name : 'Your profile'}</h1>

      <div className="flex items-center gap-4">
        {profile.profilePic ? (
          <img src={assetUrl(profile.profilePic)} alt="" className="h-20 w-20 rounded-full object-cover border border-slate-200" />
        ) : (
          <span className="h-20 w-20 rounded-full bg-brand-600 text-white text-2xl flex items-center justify-center font-bold">
            {initials}
          </span>
        )}
        {!readOnly && (
          <label className="text-sm text-brand-600 cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={avatarBusy} />
            {avatarBusy ? 'Uploading…' : 'Change photo'}
          </label>
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-3">
          {[
            ['Deadlines', stats.deadlinesCount],
            ['Events registered', stats.registeredEvents],
            ['Opps saved', stats.savedOpportunities],
          ].map(([k, v]) => (
            <div key={k} className="bg-white border border-slate-200 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-slate-900">{v}</div>
              <div className="text-xs text-slate-500">{k}</div>
            </div>
          ))}
        </div>
      )}

      {readOnly ? (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
          <p>
            <span className="text-slate-500">Email:</span> {profile.email}
          </p>
          <p>
            <span className="text-slate-500">Branch:</span> {profile.branch}
          </p>
          <p>
            <span className="text-slate-500">Year:</span> {profile.year}
          </p>
          {profile.bio && <p className="whitespace-pre-wrap">{profile.bio}</p>}
        </div>
      ) : (
        <>
          <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="font-semibold">Edit profile</h2>
            {['name', 'bio', 'branch', 'year'].map((f) => (
              <div key={f}>
                <label className="block text-sm font-medium capitalize mb-1">{f}</label>
                {f === 'bio' ? (
                  <textarea
                    className="w-full border rounded-lg px-3 py-2"
                    rows={3}
                    value={form[f]}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  />
                ) : (
                  <input
                    className="w-full border rounded-lg px-3 py-2"
                    value={form[f]}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>

          <form onSubmit={savePw} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="font-semibold">Change password</h2>
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Current password"
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
              required
            />
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2"
              placeholder="New password"
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
              required
            />
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Confirm new password"
              value={pw.confirm}
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
              required
            />
            <button
              type="submit"
              disabled={pwLoading}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium disabled:opacity-60"
            >
              {pwLoading ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
