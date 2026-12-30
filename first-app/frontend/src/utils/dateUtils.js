export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLongDate(date = new Date()) {
  const d = typeof date === 'string' ? new Date(`${date}T00:00:00`) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatClockTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Formats HH:mm or HH:mm:ss string from backend into 12-hour friendly time (e.g., "09:00 AM")
 */
export function formatReminderTime(timeStr) {
  if (!timeStr) return 'No reminder';
  const [rawHour, rawMinute] = timeStr.split(':');
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeStr;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/**
 * Normalizes backend time string ("09:00:00") to HTML <input type="time"> format ("09:00")
 */
export function toTimeInputValue(timeStr) {
  if (!timeStr) return '';
  return timeStr.slice(0, 5);
}

export function formatDateTimeTime(isoDateTime) {
  if (!isoDateTime) return '';
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatMonthYear(year, month) {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatOverdueDuration(minutes) {
  if (!minutes || minutes <= 0) return 'Due now';
  if (minutes < 60) return `${minutes} min overdue`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m overdue` : `${hours}h overdue`;
}

/**
 * Builds an array of calendar cell descriptors for a Sunday-Saturday month grid.
 */
export function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const startingWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = 0; i < startingWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, isoDate });
  }
  return cells;
}
