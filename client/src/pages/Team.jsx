import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Team() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/users').then(r => { setUsers(r.data); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const toggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    try { await api.put(`/users/${userId}/role`, { role: newRole }); load(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h1>Team</h1><p className="page-header-sub">{users.length} members</p></div>
      </div>
      <div className="team-grid">
        {users.map(u => (
          <div key={u.id} className="card team-card">
            <div className="team-avatar">{u.name?.charAt(0).toUpperCase()}</div>
            <div className="team-name">{u.name}</div>
            <div className="team-email">{u.email}</div>
            <span className={`badge badge-${u.role}`}>{u.role}</span>
            <div style={{ marginTop: 16 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => toggleRole(u.id, u.role)}>
                {u.role === 'admin' ? 'Demote to Member' : 'Promote to Admin'}
              </button>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              Joined {new Date(u.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
