/** Resolves a file in `public/`. Full URLs (for example Supabase Storage) pass through; an empty value gives no image. */
export const asset = (path?: string | null) => {
  if (!path) return undefined;
  return /^(https?:)?\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
};

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

const DAY = 86_400_000;

/** Date-only ISO string relative to today (used for seeded demo data). */
export const isoDate = (offsetDays = 0) => new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);

/** Full ISO timestamp relative to now. */
export const stamp = (offsetDays = 0, offsetHours = 0) =>
  new Date(Date.now() + offsetDays * DAY + offsetHours * 3_600_000).toISOString();

const toDate = (value: string) => new Date(value.length === 10 ? `${value}T00:00:00` : value);

export const formatDate = (
  value: string,
  options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" },
) => toDate(value).toLocaleDateString("en-GB", options);

export const formatTime = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function relativeTime(value: string) {
  const diff = (toDate(value).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, seconds] of units) if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
  return "just now";
}

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function download(filename: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const toCsv = (rows: (string | number)[][]) =>
  rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

export function eventIcs(event: { slug: string; title: string; summary: string; date: string; start: string; end: string; venue: string }) {
  const at = (time: string) => `${event.date.replace(/-/g, "")}T${time.replace(":", "")}00`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MCC NUSC//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@mcc-nusc`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${at(event.start)}`,
    `DTEND:${at(event.end)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.summary}`,
    `LOCATION:${event.venue}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

