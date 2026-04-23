import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as adminApi from '../../api/admin.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

const base = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function UploadNotice() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notices, setNotices] = useState([]);
  const [listLoading, setListLoading] = useState(true);

  const load = async () => {
    setListLoading(true);
    try {
      const { data } = await adminApi.listNotices();
      setNotices(data.notices || []);
    } catch {
      toast.error('Failed to load notices');
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('body', body);
      if (file) fd.append('file', file);
      await adminApi.createNotice(fd);
      toast.success('Notice uploaded');
      setTitle('');
      setBody('');
      setFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="bg-white border border-slate-200 rounded-xl p-4 max-w-lg space-y-3">
        <h2 className="font-semibold">Upload official notice</h2>
        <input
          className="w-full border rounded-lg px-3 py-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full border rounded-lg px-3 py-2"
          rows={3}
          placeholder="Message"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-60 flex items-center gap-2"
        >
          {loading && <Spinner className="h-4 w-4 border-white border-t-transparent" />}
          Submit
        </button>
      </form>

      <div>
        <h2 className="font-semibold mb-3">Uploaded notices</h2>
        {listLoading ? (
          <Spinner className="h-8 w-8" />
        ) : (
          <ul className="space-y-2">
            {notices.map((n) => (
              <li key={n._id} className="bg-white border border-slate-200 rounded-lg px-4 py-3">
                <div className="font-medium">{n.title}</div>
                {n.fileUrl && (
                  <a href={`${base}${n.fileUrl}`} className="text-sm text-brand-600" target="_blank" rel="noreferrer">
                    Attachment
                  </a>
                )}
                <div className="text-xs text-slate-400 mt-1">{n.createdAt ? format(new Date(n.createdAt), 'PPP') : ''}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
