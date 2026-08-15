const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Hey {name}" / "Good morning, {name}" by time of day (BACKLOG ST-121 AC #1). */
export function buildGreeting(name: string | undefined, hour: number): string {
  const who = name?.trim() || 'there';
  return hour < 12 ? `Good morning, ${who}` : `Hey ${who}`;
}

/** "Tuesday, Aug 4" — fixed weekday/month names so this never depends on device locale/ICU data. */
export function formatHomeDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}
