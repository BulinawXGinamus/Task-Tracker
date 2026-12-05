const ICONS = {
  close: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </>
  ),
};

function Icon({ name, size = 18 }) {
  return (
    <svg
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

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'monitor' },
];

const LEAD_OPTIONS = [
  { id: 'at-time', label: 'At due time' },
  { id: '5min', label: '5 min' },
  { id: '10min', label: '10 min' },
  { id: '30min', label: '30 min' },
];

function SettingsPanel({
  theme,
  setTheme,
  remindersEnabled,
  setRemindersEnabled,
  reminderLead,
  setReminderLead,
  digestTime,
  setDigestTime,
  notificationPerm,
  onClose,
}) {
  function requestNotifications() {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    window.Notification.requestPermission().then((perm) => {
      window.dispatchEvent(new CustomEvent('task-tracker-notification-perm', { detail: perm }));
    });
  }

  return (
    <div className="settings-page">
      <section className="page-heading">
        <div className="page-heading-copy">
          <h2 className="page-title">Settings</h2>
          <p className="page-subtitle">Personalize how Task Tracker looks and reminds you.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            <Icon name="close" size={16} />
            Close
          </button>
        </div>
      </section>

      <div className="settings-grid">
        <section className="settings-card">
          <div className="settings-card-head">
            <span className="settings-icon primary">
              <Icon name="sun" size={20} />
            </span>
            <div>
              <h3 className="settings-title">Appearance</h3>
              <p className="settings-subtitle">Choose how the app looks to you.</p>
            </div>
          </div>

          <div className="segmented" role="group" aria-label="Theme">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`segment ${theme === option.id ? 'active' : ''}`}
                onClick={() => setTheme(option.id)}
                aria-pressed={theme === option.id}
              >
                <Icon name={option.icon} size={17} />
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card-head">
            <span className="settings-icon warning">
              <Icon name="bell" size={20} />
            </span>
            <div>
              <h3 className="settings-title">Reminders</h3>
              <p className="settings-subtitle">Get notified about tasks before they are due.</p>
            </div>
            <button
              type="button"
              className={`switch ${remindersEnabled ? 'on' : ''}`}
              role="switch"
              aria-checked={remindersEnabled}
              aria-label="Enable reminders"
              onClick={() => setRemindersEnabled((v) => !v)}
            >
              <span className="switch-thumb" />
            </button>
          </div>

          <div className={`settings-body ${remindersEnabled ? '' : 'is-disabled'}`}>
            <span className="settings-label">Notify me</span>
            <div className="segmented" role="group" aria-label="Reminder lead time">
              {LEAD_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`segment ${reminderLead === option.id ? 'active' : ''}`}
                  onClick={() => setReminderLead(option.id)}
                  aria-pressed={reminderLead === option.id}
                  disabled={!remindersEnabled}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <label className="settings-label" htmlFor="digest-time">
              Daily digest
            </label>
            <div className="settings-inline">
              <span className="settings-input-icon">
                <Icon name="clock" size={16} />
              </span>
              <input
                id="digest-time"
                type="time"
                className="settings-input"
                value={digestTime}
                onChange={(e) => setDigestTime(e.target.value)}
                disabled={!remindersEnabled}
              />
              <span className="settings-hint">Leave empty to turn off the digest.</span>
            </div>

            <div className="settings-inline notification-row">
              <span className="settings-label">Browser notifications</span>
              <span className={`perm-badge ${notificationPerm}`}>
                {notificationPerm === 'granted' && 'Granted'}
                {notificationPerm === 'denied' && 'Denied'}
                {notificationPerm === 'default' && 'Not enabled'}
              </span>
              {notificationPerm === 'default' && (
                <button type="button" className="btn btn-soft btn-sm" onClick={requestNotifications}>
                  Enable
                </button>
              )}
              {notificationPerm === 'denied' && (
                <span className="settings-hint">Allow notifications in your browser settings.</span>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SettingsPanel;
