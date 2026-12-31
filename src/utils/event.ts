// Checks on what an admin types. No imports, so it can be tested on its own.
export const MAX_POSTER_BYTES = 10 * 1024 * 1024;

// calendar days apart in India time
export function startsIn(start: Date, now = new Date()) {
  const day = (date: Date) => Math.floor((+date + 330 * 60_000) / 86_400_000);
  const days = day(start) - day(now);
  return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

// Times are typed and shown in India time, wherever the server runs
export const fromInput = (value: string) => new Date(`${value}+05:30`);
export const toInput = (date?: Date) => (date ? new Date(+date + 330 * 60_000).toISOString().slice(0, 16) : "");
const format = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
export const showDate = (date: Date) => format.format(date);

/** Events saved before dates existed count as upcoming. */
export function phase(event: { start?: Date; end?: Date }, now = new Date()) {
  if (event.end && event.end <= now) return "ended";
  return event.start && event.start <= now ? "live" : "upcoming";
}

/** The days of a "YYYY-MM" month as "YYYY-MM-DD", with blanks so the 1st lands on its weekday (Sunday first). */
export function monthGrid(month: string) {
  const [year, number] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return [...Array<string>(blanks).fill(""), ...Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
}

export function parseEvent(form: FormData) {
  const field = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const data = {
    title: field("title", 120),
    description: field("description", 4000),
    contacts: [1, 2].map((n) => ({ name: field(`contact${n}Name`, 80), phone: field(`contact${n}Phone`, 20) })).filter((c) => c.name || c.phone),
    link: field("link", 500),
    start: fromInput(field("start", 16)),
    end: fromInput(field("end", 16)),
  };
  const phone = /^\+?[\d\s-]{7,20}$/;

  if (!data.title || !data.description) return { error: "Add a title and a description." };
  if (!field("contact1Name", 80) || !field("contact1Phone", 20)) return { error: "Add a name and phone number for the first contact." };
  if (data.contacts.some((c) => !c.name || !phone.test(c.phone))) return { error: "Each contact needs a name and a valid phone number." };
  // only web addresses: a "javascript:" link would run code on the event page
  if (!URL.canParse(data.link) || !/^https?:$/.test(new URL(data.link).protocol)) return { error: "The registration link must start with https://" };
  if (isNaN(+data.start) || isNaN(+data.end)) return { error: "Add when the event starts and ends." };
  if (data.end <= data.start) return { error: "The event must end after it starts." };
  return { data };
}
