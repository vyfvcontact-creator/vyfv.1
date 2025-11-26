import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode.react';
import { jsPDF } from 'jspdf';

// Enhanced React Admin Dashboard with real-time stats
function App() {
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [jwt, setJwt] = useState(localStorage.getItem('yf_admin_jwt') || null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [qrToken, setQrToken] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);
  const [qrInput, setQrInput] = useState('https://example.com/session/1234');
  const [tab, setTab] = useState('dashboard'); // dashboard, qr, users, broadcast
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const refreshInterval = useRef(null);

  useEffect(() => {
    if (jwt) localStorage.setItem('yf_admin_jwt', jwt);
    else localStorage.removeItem('yf_admin_jwt');
  }, [jwt]);

  useEffect(() => {
    if (jwt) {
      fetchStats();
      fetchUsers();
      refreshInterval.current = setInterval(() => {
        fetchStats();
      }, 5000); // refresh stats every 5s
    }
    return () => clearInterval(refreshInterval.current);
  }, [jwt]);

  async function login() {
    try {
      setLoading(true);
      const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: adminCode }) });
      const j = await res.json();
      if (j.token) {
        setJwt(j.token);
        setAdminModalOpen(false);
        setAdminCode('');
      } else {
        alert(j.error || 'Login failed');
      }
    } catch (e) { alert('Login error: ' + e.message); }
    finally { setLoading(false); }
  }

  async function fetchStats() {
    try {
      const res = await fetch('/api/stats');
      const j = await res.json();
      setStats(j.stats || j);
    } catch (e) { console.error('Stats fetch error:', e); }
  }

  async function fetchUsers() {
    if (!jwt) return;
    try {
      const res = await fetch('/api/users', { headers: { Authorization: `Bearer ${jwt}` } });
      const j = await res.json();
      if (j.ok) setUsers(j.data || []);
    } catch (e) { console.error('Users fetch error:', e); }
  }

  async function generateQr() {
    try {
      const res = await fetch('/api/qr/new');
      const j = await res.json();
      setQrToken(j.token);
      setQrUrl(j.qrUrl || null);
    } catch (e) {
      setQrToken(qrInput);
      setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(qrInput)}`);
    }
  }

  function downloadPdf() {
    const doc = new jsPDF();
    doc.text('YF AI BOT - Admin Report', 10, 10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 10, 20);
    if (stats) {
      doc.text(`Total Users: ${stats.totalUsers || 0}`, 10, 30);
      doc.text(`Active Users: ${stats.activeUsers || 0}`, 10, 40);
      doc.text(`Total Messages: ${stats.totalMessages || 0}`, 10, 50);
    }
    if (qrToken) {
      doc.text(`QR Token: ${qrToken}`, 10, 60);
    }
    doc.save('yf-admin-report.pdf');
  }

  async function uploadAsset(file) {
    if (!jwt || !file) return alert('Admin login required or no file selected');
    setLoading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', headers: { Authorization: `Bearer ${jwt}` }, body: fd });
      const j = await res.json();
      if (j.ok) alert('Uploaded: ' + j.file.url);
      else alert('Upload failed');
    } catch (e) { alert('Upload error'); }
    finally { setLoading(false); }
  }

  async function doBroadcast() {
    if (!jwt) return alert('Admin login required');
    if (!broadcastMsg) return alert('Message required');
    setLoading(true);
    try {
      const res = await fetch('/api/broadcast', { method: 'POST', headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: broadcastMsg }) });
      const j = await res.json();
      if (j.ok) {
        alert('Broadcast sent!');
        setBroadcastMsg('');
      } else {
        alert('Broadcast failed: ' + j.error);
      }
    } catch (e) { alert('Broadcast error'); }
    finally { setLoading(false); }
  }

  async function toggleUserMute(phone, isMuted) {
    if (!jwt) return;
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(phone)}`, { method: 'PUT', headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ isMuted: !isMuted }) });
      const j = await res.json();
      if (j.ok) {
        await fetchUsers();
      }
    } catch (e) { alert('Error updating user'); }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">🤖 YF AI BOT Admin</h1>
              <p className="text-sm text-gray-600">WhatsApp Bot with Groq/Gemini AI</p>
            </div>
            <div className="flex gap-2">
              {!jwt ? (
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700" onClick={() => setAdminModalOpen(true)}>Login Admin</button>
              ) : (
                <div className="flex gap-2 items-center">
                  <span className="text-sm text-green-600">✓ Logged in</span>
                  <button className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600" onClick={() => setJwt(null)}>Logout</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {jwt && (
          <>
            {/* Tabs */}
            <div className="flex gap-2 mb-6 bg-white rounded-lg shadow p-2">
              {['dashboard', 'qr', 'broadcast', 'users'].map(t => (
                <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded ${tab === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  {t === 'dashboard' && '📊'} {t === 'qr' && '🔲'} {t === 'broadcast' && '📢'} {t === 'users' && '👥'} {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Dashboard Tab */}
            {tab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {stats && (
                  <>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-3xl font-bold text-indigo-600">{stats.totalUsers || 0}</div>
                      <div className="text-sm text-gray-600">Total Users</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-3xl font-bold text-green-600">{stats.activeUsers || 0}</div>
                      <div className="text-sm text-gray-600">Active Users</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-3xl font-bold text-blue-600">{stats.totalMessages || 0}</div>
                      <div className="text-sm text-gray-600">Total Messages</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-3xl font-bold text-gray-600">{Math.floor((stats.uptimeSeconds || 0) / 60)}m</div>
                      <div className="text-sm text-gray-600">Bot Uptime</div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* QR Tab */}
            {tab === 'qr' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="font-semibold text-lg mb-4">Generate QR</h2>
                  <input className="w-full p-2 border rounded mb-3" value={qrInput} onChange={e => setQrInput(e.target.value)} placeholder="QR data" />
                  <div className="flex gap-2 mb-4">
                    <button className="flex-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700" onClick={() => { setQrToken(qrInput); setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(qrInput)}`); }}>Local</button>
                    <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={generateQr}>Server</button>
                    <button className="flex-1 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700" onClick={downloadPdf}>PDF</button>
                  </div>
                  <div className="flex justify-center bg-gray-100 p-4 rounded">
                    {qrToken ? <QRCode value={qrToken} size={200} level="H" includeMargin={true} /> : <div className="text-gray-500">No QR</div>}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="font-semibold text-lg mb-4">Upload Asset</h2>
                  <input type="file" onChange={e => uploadAsset(e.target.files[0])} className="w-full mb-4" />
                  {qrUrl && (
                    <>
                      <p className="text-sm text-gray-600 mb-2">QR URL:</p>
                      <a href={qrUrl} target="_blank" rel="noreferrer" className="text-blue-600 break-all text-sm">{qrUrl}</a>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Broadcast Tab */}
            {tab === 'broadcast' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="font-semibold text-lg mb-4">Send Broadcast</h2>
                <textarea className="w-full p-3 border rounded mb-4 h-40" value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} placeholder="Broadcast message..." />
                <button className="w-full px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 font-semibold" onClick={doBroadcast} disabled={loading}>
                  {loading ? 'Sending...' : 'Send to All Users'}
                </button>
              </div>
            )}

            {/* Users Tab */}
            {tab === 'users' && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-6">
                  <h2 className="font-semibold text-lg mb-4">Users ({users.length})</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-4 py-2 text-left">Phone</th>
                          <th className="px-4 py-2 text-left">Name</th>
                          <th className="px-4 py-2 text-left">Messages</th>
                          <th className="px-4 py-2 text-left">Status</th>
                          <th className="px-4 py-2 text-left">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id} className="border-t">
                            <td className="px-4 py-2">{u.phoneNumber}</td>
                            <td className="px-4 py-2">{u.name}</td>
                            <td className="px-4 py-2">{u.messageCount}</td>
                            <td className="px-4 py-2">
                              <span className={`px-2 py-1 rounded text-xs ${u.isMuted ? 'bg-yellow-100 text-yellow-800' : u.isBlacklisted ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                {u.isMuted ? 'Muted' : u.isBlacklisted ? 'Blocked' : 'Active'}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <button onClick={() => toggleUserMute(u.phoneNumber, u.isMuted)} className="text-sm px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
                                {u.isMuted ? 'Unmute' : 'Mute'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Login Modal */}
      {adminModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-6">
            <h3 className="text-xl font-semibold mb-2">Admin Login</h3>
            <p className="text-xs text-gray-500 mb-4">⚠️ Server-side verification only. Never share credentials.</p>
            <input className="w-full p-3 border rounded mb-4" type="password" value={adminCode} onChange={e => setAdminCode(e.target.value)} placeholder="Admin Code" onKeyPress={e => e.key === 'Enter' && login()} />
            <div className="flex gap-2">
              <button className="flex-1 px-4 py-2 border rounded hover:bg-gray-100" onClick={() => setAdminModalOpen(false)}>Cancel</button>
              <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold" onClick={login} disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

if (typeof document !== 'undefined') {
  const el = document.getElementById('root') || document.body.appendChild(document.createElement('div'));
  el.id = 'root';
  createRoot(el).render(<App />);
}

export default App;
