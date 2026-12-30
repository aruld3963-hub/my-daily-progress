import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api/apiClient';
import {
  buildMonthGrid,
  formatDateTimeTime,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  getTodayIsoDate,
} from '../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getLevelClass(entry) {
  if (!entry || entry.totalTasks === 0) return '';
  if (entry.completionPercentage === 100) return 'level-high';
  if (entry.completionPercentage >= 50) return 'level-mid';
  if (entry.completionPercentage > 0) return 'level-low';
  return 'level-zero';
}

export default function HistoryPage({ refreshSignal }) {
  const todayIso = getTodayIsoDate();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [history, setHistory] = useState(null);
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [dayDetail, setDayDetail] = useState(null);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [loadingDay, setLoadingDay] = useState(false);
  const [error, setError] = useState('');

  const loadMonth = useCallback(async () => {
    setLoadingMonth(true);
    setError('');
    try {
      const data = await api.getMonthlyHistory(year, month);
      setHistory(data);
    } catch (err) {
      setError(err.message || 'Unable to load monthly history.');
    } finally {
      setLoadingMonth(false);
    }
  }, [year, month]);

  const loadDay = useCallback(async (isoDate) => {
    setLoadingDay(true);
    try {
      const detail = await api.getDayDetail(isoDate);
      setDayDetail(detail);
    } catch {
      setDayDetail(null);
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    loadMonth();
  }, [loadMonth, refreshSignal]);

  useEffect(() => {
    loadDay(selectedDate);
  }, [selectedDate, loadDay, refreshSignal]);

  const dayMap = useMemo(() => {
    const map = {};
    (history?.days || []).forEach((d) => {
      map[d.date] = d;
    });
    return map;
  }, [history]);

  const gridCells = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const recentDays = useMemo(() => {
    const days = history?.days || [];
    return days.slice(-7);
  }, [history]);

  function handlePrevMonth() {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  return (
    <div>
      {error && (
        <div className="alert-banner error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadMonth}>
            Retry
          </button>
        </div>
      )}

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">
              {history?.averageCompletionPercentage ?? 0}%
            </div>
            <div className="stat-label">Monthly Average</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Award size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{history?.perfectDays ?? 0}</div>
            <div className="stat-label">Perfect 100% Days</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Flame size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{history?.currentStreak ?? 0}d</div>
            <div className="stat-label">Current Streak</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <Calendar size={20} />
          </div>
          <div>
            <div className="stat-value tabular-nums">{history?.bestStreak ?? 0}d</div>
            <div className="stat-label">Best Streak</div>
          </div>
        </div>
      </div>

      <div className="history-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <section className="card" aria-label="Monthly progress calendar">
            <div className="calendar-header">
              <h2 className="calendar-month-label">{formatMonthYear(year, month)}</h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const current = new Date();
                    setYear(current.getFullYear());
                    setMonth(current.getMonth() + 1);
                    setSelectedDate(todayIso);
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {loadingMonth ? (
              <div className="loading-state">
                <div className="spinner" />
                <span>Loading history from MySQL...</span>
              </div>
            ) : (
              <>
                <div className="calendar-weekdays">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd}>{wd}</div>
                  ))}
                </div>

                <div className="calendar-days">
                  {gridCells.map((cell, idx) => {
                    if (!cell) {
                      return <div key={`empty-${idx}`} className="calendar-cell empty" />;
                    }
                    const entry = dayMap[cell.isoDate];
                    const classes = [
                      'calendar-cell',
                      getLevelClass(entry),
                      cell.isoDate === todayIso ? 'today' : '',
                      cell.isoDate === selectedDate ? 'selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={cell.isoDate}
                        type="button"
                        className={classes}
                        onClick={() => setSelectedDate(cell.isoDate)}
                        title={
                          entry
                            ? `${cell.isoDate}: ${entry.completedTasks}/${entry.totalTasks} tasks (${entry.completionPercentage}%)`
                            : `${cell.isoDate}: No records`
                        }
                      >
                        <span className="cal-day-num tabular-nums">{cell.day}</span>
                        {entry && (
                          <span className="cal-day-pct tabular-nums">
                            {entry.completionPercentage}%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="calendar-legend">
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#6ee7b7' }} />
                    100% Complete
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#a5b4fc' }} />
                    50%–99%
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#fcd34d' }} />
                    1%–49%
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#fca5a5' }} />
                    0%
                  </span>
                  <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#f1f5f9', border: '1px solid #cbd5e1' }} />
                    No record
                  </span>
                </div>
              </>
            )}
          </section>

          {recentDays.length > 0 && (
            <section className="card" aria-label="Recent recorded days trend">
              <div className="section-header" style={{ marginBottom: 4 }}>
                <h2 className="section-title">
                  <BarChart3 size={18} color="#4f46e5" />
                  <span>Recent Recorded Days</span>
                </h2>
              </div>
              <div className="mini-chart">
                {recentDays.map((d) => (
                  <div key={d.date} className="mini-chart-col">
                    <span className="mini-chart-label tabular-nums">
                      {d.completionPercentage}%
                    </span>
                    <div className="mini-chart-bar-wrap">
                      <div
                        className={`mini-chart-bar ${d.completionPercentage === 100 ? 'perfect' : ''}`}
                        style={{ height: `${Math.max(d.completionPercentage, 4)}%` }}
                      />
                    </div>
                    <span className="mini-chart-label">{formatShortDate(d.date)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="card" aria-label="Selected day details">
          <div className="section-header" style={{ marginBottom: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.05rem' }}>
              <span>{formatLongDate(selectedDate)}</span>
            </h2>
          </div>

          {loadingDay ? (
            <div className="loading-state" style={{ padding: '32px 10px' }}>
              <div className="spinner" />
              <span>Loading day details...</span>
            </div>
          ) : !dayDetail || dayDetail.totalTasks === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 12 }}>
              No activity history was recorded for this date. Progress is saved automatically in
              MySQL each day you open and use the app.
            </p>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  margin: '12px 0 8px',
                }}
              >
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <strong>{dayDetail.completedTasks}</strong> of{' '}
                  <strong>{dayDetail.totalTasks}</strong> completed
                </span>
                <span className="count-pill tabular-nums">
                  {dayDetail.completionPercentage}%
                </span>
              </div>

              <div className="progress-bar-track" style={{ background: 'var(--bg-hover)' }}>
                <div
                  className={`progress-bar-fill ${
                    dayDetail.completionPercentage < 40
                      ? 'low'
                      : dayDetail.completionPercentage < 75
                      ? 'mid'
                      : ''
                  }`}
                  style={{ width: `${dayDetail.completionPercentage}%` }}
                />
              </div>

              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 10 }}>
                {dayDetail.motivationalMessage}
              </p>

              <div className="detail-task-list">
                {dayDetail.tasks.map((item) => (
                  <div key={item.logId} className="detail-task-item">
                    <div className="detail-task-left">
                      {item.completed ? (
                        <CheckCircle2 size={17} color="#059669" />
                      ) : (
                        <Circle size={17} color="#94a3b8" />
                      )}
                      <div>
                        <div
                          style={{
                            fontWeight: 600,
                            textDecoration: item.completed ? 'line-through' : 'none',
                            color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {item.category}
                          {item.completedAt ? ` • Done ${formatDateTimeTime(item.completedAt)}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
