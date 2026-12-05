import { useEffect, useMemo, useRef, useState } from 'react';
import SettingsPanel from './SettingsPanel';

const API_BASE = '/api/tasks';

const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  tasks: (
    <>
      <line x1="9" y1="6" x2="21" y2="6" />
      <line x1="9" y1="12" x2="21" y2="12" />
      <line x1="9" y1="18" x2="21" y2="18" />
      <circle cx="4" cy="6" r="1" />
      <circle cx="4" cy="12" r="1" />
      <circle cx="4" cy="18" r="1" />
    </>
  ),
  pending: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </>
  ),
  completed: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="8 12 11 15 16 9" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="16" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  trash: (
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
      <path d="M9 6V4h6v2" />
    </>
  ),
  check: <polyline points="20 6 9 17 4 12" />,
  undo: (
    <>
      <polyline points="9 14 4 9 9 4" />
      <path d="M4 9h10a6 6 0 0 1 6 6v1" />
    </>
  ),
  close: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
      <line x1="3" y1="11" x2="21" y2="11" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </>
  ),
  inbox: (
    <>
      <path d="M3 12h5l2 3h4l2-3h5" />
      <path d="M5 5h14l2 7v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6z" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </>
  ),
};

function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'all', label: 'My Tasks', icon: 'tasks' },
  { id: 'pending', label: 'Pending Tasks', icon: 'pending' },
  { id: 'completed', label: 'Completed Tasks', icon: 'completed' },
  { id: 'about', label: 'About', icon: 'about' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  all: 'My Tasks',
  pending: 'Pending Tasks',
  completed: 'Completed Tasks',
  about: 'About',
  settings: 'Settings',
};

const HEADINGS = {
  dashboard: {
    title: 'Overview',
    subtitle: 'A clear view of your student task workspace.',
  },
  all: {
    title: 'My Tasks',
    subtitle: 'View, organize, and manage every task in one place.',
  },
  pending: {
    title: 'Pending Tasks',
    subtitle: 'Focus on the work that still needs to be finished.',
  },
  completed: {
    title: 'Completed Tasks',
    subtitle: 'Review everything you have already finished.',
  },
};

const FILTER_LABELS = {
  all: 'All',
  pending: 'Pending',
  completed: 'Completed',
};

function normalizeTask(task) {
  return {
    ...task,
    completed: Boolean(task.completed ?? task.done),
  };
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const REMINDER_LEAD_MINUTES = {
  'at-time': 0,
  '5min': 5,
  '10min': 10,
  '30min': 30,
};

async function apiRequest(url, options) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {}
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

function StatsGrid({ stats }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      hint: 'All saved tasks',
      icon: 'tasks',
      tone: 'primary',
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      hint: 'Still to do',
      icon: 'pending',
      tone: 'warning',
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      hint: 'Finished work',
      icon: 'completed',
      tone: 'success',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => (
        <article className="stat-card" key={card.label}>
          <div className="stat-card-top">
            <span className="stat-label">{card.label}</span>
            <span className={`stat-icon ${card.tone}`}>
              <Icon name={card.icon} size={20} />
            </span>
          </div>
          <strong className="stat-value">{card.value}</strong>
          <span className="stat-hint">{card.hint}</span>
        </article>
      ))}
    </section>
  );
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={22} />
      </span>
      <strong className="empty-title">{title}</strong>
      <p className="empty-text">{text}</p>
    </div>
  );
}

function TaskRow({ task, busyId, onToggle, onDelete }) {
  return (
    <article className={`task-row ${task.completed ? 'is-completed' : ''}`}>
      <div className="task-info">
        <div className="task-title-row">
          <span className={`status-dot ${task.completed ? 'done' : 'pending'}`} />
          <h4 className="task-title-text">{task.title}</h4>
        </div>
        <div className="task-meta">
          <span className="meta-item">
            <Icon name="calendar" size={14} />
            {formatDate(task.created_at)}
          </span>
          {task.due_at && (
            <span
              className={`meta-item due ${
                !task.completed && new Date(task.due_at).getTime() < Date.now() ? 'overdue' : ''
              }`}
            >
              <Icon name="clock" size={14} />
              Due {formatDateTime(task.due_at)}
            </span>
          )}
          <span className={`status-badge ${task.completed ? 'done' : 'pending'}`}>
            {task.completed ? 'Completed' : 'Pending'}
          </span>
        </div>
      </div>
      <div className="task-actions">
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => onToggle(task)}
          disabled={busyId === task.id}
        >
          <Icon name={task.completed ? 'undo' : 'check'} size={15} />
          {task.completed ? 'Undo' : 'Mark as Done'}
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onDelete(task)}
          disabled={busyId === task.id}
          aria-label={`Delete ${task.title}`}
        >
          <Icon name="trash" size={15} />
          Delete
        </button>
      </div>
    </article>
  );
}

function TaskColumn({ title, icon, tasks, isCompleted, loading, hasSearch, busyId, onToggle, onDelete }) {
  const emptyText = hasSearch
    ? 'No tasks match your search.'
    : isCompleted
      ? 'Tasks you mark as done will appear here.'
      : 'No pending tasks. Add one to get started.';

  return (
    <section className="task-column">
      <div className="column-header">
        <div className="column-heading">
          <Icon name={icon} size={17} />
          <h3 className="column-title">{title}</h3>
        </div>
        <span className="count-badge">{tasks.length}</span>
      </div>

      {loading ? (
        <p className="loading-text">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <EmptyState icon={icon} title="Nothing here yet" text={emptyText} />
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              busyId={busyId}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function AboutPanel() {
  return (
    <section className="about-grid" aria-label="About Task Tracker">
      <article className="about-card">
        <span className="about-icon primary">
          <Icon name="tasks" size={22} />
        </span>
        <h2 className="about-title">Task Tracker</h2>
        <p className="about-text">
          A focused task management application for students. Add tasks, track
          progress, and keep everything saved in PostgreSQL.
        </p>
      </article>
      <article className="about-card">
        <span className="about-icon success">
          <Icon name="completed" size={22} />
        </span>
        <h2 className="about-title">Version 2.3.2</h2>
        <ul className="about-list">
          <li>Add, view, and delete tasks</li>
          <li>Mark tasks as done or undo them</li>
          <li>Search and filter from live database records</li>
          <li>Dashboard statistics update automatically</li>
        </ul>
      </article>
      <article className="about-card">
        <span className="about-icon warning">
          <Icon name="dashboard" size={22} />
        </span>
        <h2 className="about-title">Technology</h2>
        <ul className="about-list">
          <li>React with Vite for the dashboard</li>
          <li>Node.js and Express for the API</li>
          <li>PostgreSQL for persistent storage</li>
          <li>GitHub and Render for source and hosting</li>
        </ul>
      </article>
    </section>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [musicOn, setMusicOn] = useState(false);


  // --- Theme state (persisted in localStorage) ---
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('task-tracker-theme');
      if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    } catch (e) {}
    return 'system';
  });

  // --- Reminder state ---
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderLead, setReminderLead] = useState('at-time');
  const [digestTime, setDigestTime] = useState('');
  const [notificationPerm, setNotificationPerm] = useState('default');

  // persist reminders prefs
  useEffect(() => {
    try {
      localStorage.setItem(
        'task-tracker-reminders',
        JSON.stringify({ enabled: remindersEnabled, lead: reminderLead, digest: digestTime })
      );
    } catch (e) {}
  }, [remindersEnabled, reminderLead, digestTime]);

  // apply theme to html element + persist + follow OS changes in system mode
  useEffect(() => {
    const html = document.documentElement;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (mql.matches ? 'dark' : 'light') : theme;
      html.setAttribute('data-theme', resolved);
      html.style.colorScheme = resolved;
    };
    apply();
    try {
      localStorage.setItem('task-tracker-theme', theme);
    } catch (e) {}
    if (theme === 'system') {
      mql.addEventListener('change', apply);
      return () => mql.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);

  // keep notification permission state in sync
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    setNotificationPerm(window.Notification.permission);
    const onPerm = (event) => setNotificationPerm(event.detail);
    window.addEventListener('task-tracker-notification-perm', onPerm);
    return () => window.removeEventListener('task-tracker-notification-perm', onPerm);
  }, []);

  // --- Reminder scheduling ---
  const notifiedRef = useRef(new Set());

  // Restore which reminders have already fired so a reload does not repeat them.
  useEffect(() => {
    try {
      const raw = localStorage.getItem('task-tracker-notified');
      if (raw) notifiedRef.current = new Set(JSON.parse(raw));
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!remindersEnabled) return undefined;

    function markNotified(key) {
      notifiedRef.current.add(key);
      try {
        const recent = Array.from(notifiedRef.current).slice(-200);
        localStorage.setItem('task-tracker-notified', JSON.stringify(recent));
      } catch (e) {}
    }

    function notify(title, body) {
      if (notificationPerm === 'granted' && 'Notification' in window) {
        try {
          new window.Notification(title, { body });
          return;
        } catch (e) {}
      }
      showNotice('info', `${title}: ${body}`);
    }

    function checkReminders() {
      const now = Date.now();
      const leadMs = (REMINDER_LEAD_MINUTES[reminderLead] ?? 0) * 60 * 1000;

      tasks.forEach((task) => {
        if (task.completed || !task.due_at) return;
        const due = new Date(task.due_at).getTime();
        if (Number.isNaN(due)) return;
        const key = `${task.id}:${task.due_at}:${reminderLead}`;
        if (now >= due - leadMs && now < due + 60 * 60 * 1000 && !notifiedRef.current.has(key)) {
          markNotified(key);
          notify('Task reminder', `"${task.title}" is due ${formatDateTime(task.due_at)}.`);
        }
      });

      if (digestTime) {
        const [hours, minutes] = digestTime.split(':').map(Number);
        if (Number.isFinite(hours) && Number.isFinite(minutes)) {
          const nowDate = new Date();
          const target = new Date(nowDate);
          target.setHours(hours, minutes, 0, 0);
          const dayKey = `digest:${nowDate.toDateString()}:${digestTime}`;
          if (
            nowDate >= target &&
            nowDate - target < 60 * 60 * 1000 &&
            !notifiedRef.current.has(dayKey)
          ) {
            markNotified(dayKey);
            const pending = tasks.filter((task) => !task.completed).length;
            notify(
              'Daily task digest',
              pending === 0
                ? 'You have no pending tasks. Nice work!'
                : `You have ${pending} pending task${pending === 1 ? '' : 's'}.`
            );
          }
        }
      }
    }

    checkReminders();
    const timer = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remindersEnabled, reminderLead, digestTime, notificationPerm, tasks]);


  const currentDate = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  function showNotice(type, message) {
    setNotice({ type, message });
  }

  async function loadTasks() {
    setLoading(true);
    try {
      const data = await apiRequest(API_BASE);
      setTasks(Array.isArray(data) ? data.map(normalizeTask) : []);
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function addTask(event) {
    event.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      showNotice('error', 'Enter a task title first.');
      return;
    }

    setSaving(true);
    try {
      const created = await apiRequest(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trimmed,
          dueAt: dueAt ? new Date(dueAt).toISOString() : null,
        }),
      });
      setTasks((current) => [...current, normalizeTask(created)]);
      setTitle('');
      setDueAt('');
      setShowAddForm(false);
      showNotice('success', 'Task added successfully.');
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    const completed = !task.completed;
    setBusyId(task.id);
    try {
      const updated = await apiRequest(`${API_BASE}/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? normalizeTask(updated) : item))
      );
      showNotice(
        'success',
        completed ? 'Task marked as completed.' : 'Task moved back to pending.'
      );
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setBusyId(target.id);
    try {
      await apiRequest(`${API_BASE}/${target.id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((item) => item.id !== target.id));
      setDeleteTarget(null);
      showNotice('success', 'Task deleted successfully.');
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setBusyId(null);
    }
  }

  function handleNav(id) {
    setActiveNav(id);
    setFilter(id === 'pending' || id === 'completed' ? id : 'all');
  }

  function handleFilter(id) {
    setFilter(id);
    setActiveNav(id);
  }

  const stats = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => !task.completed).length,
      completed: tasks.filter((task) => task.completed).length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'pending' && !task.completed) ||
        (filter === 'completed' && task.completed);
      const matchesSearch = !query || task.title.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  const pendingTasks = filteredTasks.filter((task) => !task.completed);
  const completedTasks = filteredTasks.filter((task) => task.completed);
  const heading = HEADINGS[activeNav] || HEADINGS.dashboard;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="check" size={22} />
          </span>
          <span className="brand-copy">
            <strong className="brand-name">Task Tracker</strong>
            <span className="brand-subtitle">Student workspace</span>
          </span>
        </div>

        <nav className="nav" aria-label="Main navigation">
          <span className="nav-label">Workspace</span>
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
              aria-current={activeNav === item.id ? 'page' : undefined}
            >
              <Icon name={item.icon} size={18} className="nav-icon" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="footer-badge">Group 6</span>
          <span>Lesson 4 · v2.3.2</span>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-heading">
            <h1 className="topbar-title">{PAGE_TITLES[activeNav]}</h1>
            <p className="topbar-date">{currentDate}</p>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={17} className="search-icon" />
              <input
                className="search-input"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
              />
            </label>
            <div className="profile">
              <span className="avatar">
                <Icon name="user" size={18} />
              </span>
              <span className="profile-copy">
                <strong className="profile-name">Student Account</strong>
                <span className="profile-role">Student</span>
              </span>
            </div>
          </div>
        </header>

        <main className="content">
          {activeNav === 'about' ? (
            <AboutPanel />
          ) : activeNav === 'settings' ? (
            <SettingsPanel
              theme={theme}
              setTheme={setTheme}
              remindersEnabled={remindersEnabled}
              setRemindersEnabled={setRemindersEnabled}
              reminderLead={reminderLead}
              setReminderLead={setReminderLead}
              digestTime={digestTime}
              setDigestTime={setDigestTime}
              notificationPerm={notificationPerm}
              onClose={() => setActiveNav('dashboard')}
            />
          ) : (
            <>
              <section className="page-heading">
                <div className="page-heading-copy">
                  <h2 className="page-title">{heading.title}</h2>
                  <p className="page-subtitle">{heading.subtitle}</p>
                </div>
                <div className="header-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowAddForm((open) => !open)}
                  >
                    <Icon name={showAddForm ? 'close' : 'plus'} size={17} />
                    {showAddForm ? 'Close Form' : 'Add Task'}
                  </button>
                </div>
              </section>

              {showAddForm && (
                <form className="add-form-panel" onSubmit={addTask}>
                  <label className="add-input-wrap">
                    <Icon name="plus" size={17} />
                    <input
                      className="add-input"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Enter a new task title..."
                      aria-label="New task title"
                      maxLength={200}
                      autoFocus
                    />
                  </label>
                  <label className="add-due-wrap">
                    <Icon name="calendar" size={16} />
                    <input
                      className="add-input add-due-input"
                      type="datetime-local"
                      value={dueAt}
                      onChange={(event) => setDueAt(event.target.value)}
                      aria-label="Due date and time (optional)"
                      title="Due date and time (optional)"
                    />
                  </label>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Adding…' : 'Add Task'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowAddForm(false);
                      setTitle('');
                      setDueAt('');
                    }}
                  >
                    Cancel
                  </button>
                </form>
              )}

              {activeNav === 'dashboard' && <StatsGrid stats={stats} />}

              <section className="panel tasks-panel">
                <div className="panel-header">
                  <div className="panel-title-wrap">
                    <h3 className="panel-title">Task Management</h3>
                    <p className="panel-subtitle">
                      {filteredTasks.length} of {tasks.length} tasks shown
                    </p>
                  </div>
                  <div className="filter-group" role="group" aria-label="Filter tasks">
                    {Object.entries(FILTER_LABELS).map(([id, label]) => (
                      <button
                        type="button"
                        key={id}
                        className={`filter-btn ${filter === id ? 'active' : ''}`}
                        onClick={() => handleFilter(id)}
                        aria-pressed={filter === id}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="panel-body">
                  <div className="task-sections">
                    <TaskColumn
                      title="Pending"
                      icon="pending"
                      tasks={pendingTasks}
                      isCompleted={false}
                      loading={loading}
                      hasSearch={Boolean(search.trim())}
                      busyId={busyId}
                      onToggle={toggleTask}
                      onDelete={setDeleteTarget}
                    />
                    <TaskColumn
                      title="Completed"
                      icon="completed"
                      tasks={completedTasks}
                      isCompleted
                      loading={loading}
                      hasSearch={Boolean(search.trim())}
                      busyId={busyId}
                      onToggle={toggleTask}
                      onDelete={setDeleteTarget}
                    />
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      {deleteTarget && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <span className="modal-icon danger">
              <Icon name="trash" size={22} />
            </span>
            <h2 className="modal-title" id="delete-title">
              Delete this task?
            </h2>
            <p className="modal-text">
              “{deleteTarget.title}” will be permanently removed from PostgreSQL.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={busyId === deleteTarget.id}
              >
                {busyId === deleteTarget.id ? 'Deleting…' : 'Delete Task'}
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className={`toast ${notice.type}`} role="status">
          <Icon name={notice.type === 'success' ? 'completed' : 'alert'} size={18} />
          <span>{notice.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {musicOn && (
        <iframe
          title="background-music"
          src="https://www.youtube.com/embed/6zPU9yPEujw?start=3&autoplay=1&loop=1&playlist=6zPU9yPEujw&mute=0&controls=0"
          allow="autoplay; encrypted-media"
          style={{ position: 'fixed', width: 1, height: 1, opacity: 0, pointerEvents: 'none', border: 0, bottom: 0, right: 0 }}
        />
      )}

      <button
        type="button"
        onClick={() => setMusicOn((v) => !v)}
        style={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 9999,
          padding: '8px 12px',
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(15,23,42,0.8)',
          color: '#fff',
          cursor: 'pointer',
          fontSize: 13,
        }}
        aria-label="Toggle background music"
      >
        {musicOn ? '🔊 Music On' : '🔇 Music Off'}
      </button>
    </div>
  );
}
