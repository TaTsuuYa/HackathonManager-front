const formatGoogleDate = (date) =>
  date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

export function getCalendarUrl(hackathon) {
  const start = new Date(hackathon.startDate);
  const end = new Date(hackathon.endDate);
  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(hackathon.theme)}` +
    `&dates=${formatGoogleDate(start)}/${formatGoogleDate(end)}` +
    `&details=Hackathon event`
  );
}
