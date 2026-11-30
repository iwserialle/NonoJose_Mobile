const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Thu, Dec 4" */
export const shortDate = (d: Date) => `${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()}`;
const WD_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Thursday, Dec 3" */
export const longDate = (d: Date) => `${WD_LONG[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()}`;
export const weekdayShort = (d: Date) => WD[d.getDay()];
export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** "11:00 AM" */
export const clockTime = (d: Date) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
};
