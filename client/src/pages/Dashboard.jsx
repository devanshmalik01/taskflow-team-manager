import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/dashboard/stats').then(res => {
      setStats(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const s = stats || {};

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-header-sub">Welcome back, {user?.name} 👋</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-icon blue">📋</div>
          <div className="stat-card-value">{s.totalTasks || 0}</div>
          <div className="stat-card-label">Total Tasks</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-card-icon yellow">🔄</div>
          <div className="stat-card-value">{s.inProgressTasks || 0}</div>
          <div className="stat-card-label">In Progress</div>
        </div>
        <div className="stat-card green">
          <div className="stat-card-icon green">✅</div>
          <div className="stat-card-value">{s.doneTasks || 0}</div>
          <div className="stat-card-label">Completed</div>
        </div>
        <div className="stat-card red">
          <div className="stat-card-icon red">⚠️</div>
          <div className="stat-card-value">{s.overdueTasks || 0}</div>
          <div className="stat-card-label">Overdue</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-card-icon purple">📁</div>
          <div className="stat-card-value">{s.activeProjects || 0}</div>
          <div className="stat-card-label">Active Projects</div>
        </div>
      </div>

      {/* Task Distribution */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>Task Distribution</h3>
        <div style={{ display: 'flex', gap: 8, height: 12, borderRadius: 6, overflow: 'hidden', background: 'var(--bg-primary)' }}>
          {s.totalTasks > 0 && (
            <>
              <div style={{ width: `${(s.todoTasks / s.totalTasks) * 100}%`, background: 'var(--yellow)', borderRadius: 6, transition: 'width 0.5s' }} />
              <div style={{ width: `${(s.inProgressTasks / s.totalTasks) * 100}%`, background: 'var(--blue)', borderRadius: 6, transition: 'width 0.5s' }} />
              <div style={{ width: `${(s.doneTasks / s.totalTasks) * 100}%`, background: 'var(--green)', borderRadius: 6, transition: 'width 0.5s' }} />
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 12, fontSize: 13 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--yellow)' }}></span>
            Todo ({s.todoTasks || 0})
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--blue)' }}></span>
            In Progress ({s.inProgressTasks || 0})
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green)' }}></span>
            Done ({s.doneTasks || 0})
          </span>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="card">
        <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>Recent Tasks</h3>
        {s.recentTasks?.length > 0 ? (
          <div className="task-list">
            {s.recentTasks.map(task => (
              <div key={task.id} className="task-item">
                <div className={`task-item-priority ${task.priority}`}></div>
                <div className="task-item-content">
                  <div className="task-item-title">{task.title}</div>
                  <div className="task-item-meta">
                    <span>{task.project?.name}</span>
                    <span>{task.assignee?.name || 'Unassigned'}</span>
                    {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <span className={`badge badge-${task.status}`}>{task.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No tasks yet</h3>
            <p>Create a project and add some tasks to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
