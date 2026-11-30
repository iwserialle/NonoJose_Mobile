const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Thu, Dec 4" */
export const shortDate = (d: Date) => `${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()}`;
export const weekdayShort = (d: Date) => WD[d.getDay()];
export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
