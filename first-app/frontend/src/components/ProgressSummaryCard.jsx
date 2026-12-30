import React from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Flame,
  ListChecks,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { formatLongDate } from '../utils/dateUtils';

export default function ProgressSummaryCard({ progress }) {
  const total = progress?.totalTasks ?? 0;
  const completed = progress?.completedTasks ?? 0;
  const pending = progress?.pendingTasks ?? 0;
  const percentage = progress?.completionPercentage ?? 0;
  const currentStreak = progress?.currentStreak ?? 0;
  const message =
    progress?.motivationalMessage ||
    'Add your daily activities to start building unstoppable consistency!';

  const barToneClass = percentage < 40 ? 'low' : percentage < 75 ? 'mid' : '';

  return (
    <section className="progress-hero" aria-label="Today's progress summary">
      <div className="progress-hero-top">
        <div>
          <div className="hero-eyebrow">
            Today &bull; {progress?.date ? formatLongDate(progress.date) : formatLongDate()}
          </div>
          <h2 className="hero-title">
            {percentage === 100 && total > 0
              ? 'All Daily Goals Completed!'
              : pending > 0
              ? `${pending} ${pending === 1 ? 'task' : 'tasks'} left to finish today`
              : 'Ready to track your day'}
          </h2>
          <div className="hero-motivation">
            {percentage === 100 && total > 0 ? (
              <Trophy size={16} color="#fcd34d" />
            ) : (
              <Sparkles size={16} color="#a5b4fc" />
            )}
            <span>{message}</span>
          </div>
        </div>

        <div className="hero-percent-box">
          <div className="hero-percent tabular-nums">{percentage}%</div>
          <div className="hero-percent-label">Daily Completion</div>
        </div>
      </div>

      <div className="progress-bar-wrap">
        <div
          className="progress-bar-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily completion percentage"
        >
          <div
            className={`progress-bar-fill ${barToneClass}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="hero-stats-grid">
        <div className="hero-stat">
          <div className="hero-stat-icon">
            <ListChecks size={18} color="#c7d2fe" />
          </div>
          <div>
            <div className="hero-stat-value tabular-nums">{total}</div>
            <div className="hero-stat-label">Total Tasks</div>
          </div>
        </div>

        <div className="hero-stat">
          <div className="hero-stat-icon">
            <CheckCircle2 size={18} color="#6ee7b7" />
          </div>
          <div>
            <div className="hero-stat-value tabular-nums">{completed}</div>
            <div className="hero-stat-label">Completed</div>
          </div>
        </div>

        <div className="hero-stat">
          <div className="hero-stat-icon">
            <CircleDashed size={18} color="#fcd34d" />
          </div>
          <div>
            <div className="hero-stat-value tabular-nums">{pending}</div>
            <div className="hero-stat-label">Pending</div>
          </div>
        </div>

        <div className="hero-stat">
          <div className="hero-stat-icon">
            <Flame size={18} color="#fdba74" />
          </div>
          <div>
            <div className="hero-stat-value tabular-nums">{currentStreak}d</div>
            <div className="hero-stat-label">Current Streak</div>
          </div>
        </div>
      </div>
    </section>
  );
}
