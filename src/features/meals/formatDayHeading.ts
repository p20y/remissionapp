const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "YYYY-MM-DD" -> "Monday, Jul 27" — the list's day-group heading (BACKLOG ST-211 AC #3). Fixed arrays rather than Intl, same reasoning as Home's/Calendar's date formatters. */
export function formatDayHeading(dateString: string): string {
  const date = new Date(`${dateString}T00:00:00`);
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}
