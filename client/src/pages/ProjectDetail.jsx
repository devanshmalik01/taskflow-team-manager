import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', assigneeId: '', dueDate: '' });
  const [error, setError] = useState('');

  const load = () => {
    Promise.all([api.get(`/projects/${id}`), api.get('/users')])
      .then(([pRes, uRes]) => { setProject(pRes.data); setAllUsers(uRes.data); setLoading(false); })
      .catch(() => { setLoading(false); navigate('/projects'); });
  };
  useEffect(() => { load(); }, [id]);

  const createTask = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.post('/tasks', { ...taskForm, projectId: id, assigneeId: taskForm.assigneeId || null });
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', priority: 'medium', assigneeId: '', dueDate: '' });
      load();
    } catch (err) { setError(err.response?.data?.message || 'Error'); }
  };

  const updateTaskStatus = async (taskId, status) => {
    try { await api.put(`/tasks/${taskId}`, { status }); load(); } catch {}
  };

  const deleteTask = async (taskId) => {
    try { await api.delete(`/tasks/${taskId}`); load(); } catch {}
  };

  const addMember = async (userId) => {
    try { await api.post(`/projects/${id}/members`, { userId }); setShowMemberModal(false); load(); } catch {}
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try { await api.delete(`/projects/${id}/members/${userId}`); load(); } catch {}
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!project) return null;

  const tasks = project.tasks || [];
  const cols = [
    { key: 'todo', label: 'To Do', color: 'var(--yellow)' },
    { key: 'in-progress', label: 'In Progress', color: 'var(--blue)' },
    { key: 'done', label: 'Done', color: 'var(--green)' },
  ];

  const nonMembers = allUsers.filter(u => !project.members?.some(m => m.id === u.id));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-icon" onClick={() => navigate('/projects')}>←</button>
            <h1>{project.name}</h1>
            <span className={`badge badge-${project.status}`}>{project.status}</span>
          </div>
          <p className="page-header-sub">{project.description || 'No description'}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {user?.role === 'admin' && (
            <button className="btn btn-secondary btn-sm" onClick={() => setShowMemberModal(true)}>+ Member</button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setShowTaskModal(true)}>+ Task</button>
        </div>
      </div>

      {/* Members */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Team Members ({project.members?.length || 0})</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {project.members?.map(m => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'var(--bg-primary)', borderRadius: 20, fontSize: 13 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#fff' }}>
                {m.name?.charAt(0).toUpperCase()}
              </div>
              {m.name}
              {user?.role === 'admin' && m.id !== project.ownerId && (
                <button onClick={() => removeMember(m.id)} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 14, padding: 0 }}>×</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban">
        {cols.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="kanban-col">
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }}></span>
                  {col.label}
                </div>
                <span className="kanban-col-count">{colTasks.length}</span>
              </div>
              {colTasks.map(task => (
                <div key={task.id} className="kanban-card">
                  <div className="kanban-card-title">{task.title}</div>
                  <div className="kanban-card-meta">
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{task.assignee?.name || 'Unassigned'}</span>
                  </div>
                  {task.dueDate && (
                    <div style={{ fontSize: 11, color: new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'var(--red)' : 'var(--text-muted)', marginTop: 8 }}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
                    {col.key !== 'todo' && (
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11, padding: '3px 8px' }}
                        onClick={() => updateTaskStatus(task.id, col.key === 'done' ? 'in-progress' : 'todo')}>
                        ← {col.key === 'done' ? 'In Progress' : 'Todo'}
                      </button>
                    )}
                    {col.key !== 'done' && (
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11, padding: '3px 8px' }}
                        onClick={() => updateTaskStatus(task.id, col.key === 'todo' ? 'in-progress' : 'done')}>
                        {col.key === 'todo' ? 'In Progress' : 'Done'} →
                      </button>
                    )}
                    {user?.role === 'admin' && (
                      <button className="btn btn-danger btn-sm" style={{ fontSize: 11, padding: '3px 8px' }}
                        onClick={() => deleteTask(task.id)}>🗑</button>
                    )}
                  </div>
                </div>
              ))}
              {colTasks.length === 0 && (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>No tasks</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Task</h2>
              <button className="modal-close" onClick={() => setShowTaskModal(false)}>×</button>
            </div>
            {error && <div className="auth-error">{error}</div>}
            <form onSubmit={createTask}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select className="form-select" value={taskForm.assigneeId} onChange={e => setTaskForm({...taskForm, assigneeId: e.target.value})}>
                  <option value="">Unassigned</option>
                  {project.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Member</h2>
              <button className="modal-close" onClick={() => setShowMemberModal(false)}>×</button>
            </div>
            {nonMembers.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {nonMembers.map(u => (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: '#fff' }}>
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div><div style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div></div>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => addMember(u.id)}>Add</button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>All users are already members.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
