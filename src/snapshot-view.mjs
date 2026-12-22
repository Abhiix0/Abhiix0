const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A validated snapshot supplies consecutive UTC days in chronological order.
export function contributionCalendar(contributions) {
  if (contributions.length === 0) return { days: [], months: [] };

  const firstWeekday = new Date(contributions[0].date + 'T00:00:00Z').getUTCDay();
  const marks = [];
  const days = contributions.map((day, index) => {
    const offset = firstWeekday + index;
    const column = Math.floor(offset / 7);
    const row = offset % 7;
    const monthIndex = Number(day.date.slice(5, 7)) - 1;
    if (index === 0 || day.date.endsWith('-01')) {
      marks.push({ label: months[monthIndex], column });
    }

    return { ...day, column, row };
  });

  // A range can start days before the next month. Prefer the full month label.
  const monthLabels = marks.filter((mark, index) =>
    index === marks.length - 1 || marks[index + 1].column - mark.column >= 3
  );
  return { days, months: monthLabels };
}

export function contributionIntensity(count) {
  if (count === 0) return 0;
  if (count < 4) return 1;
  if (count < 8) return 2;
  if (count < 12) return 3;
  return 4;
}

export function languageDistribution(repositories, limit = 6) {
  const bytesByName = new Map();
  for (const { languages } of repositories) {
    for (const { name, bytes } of languages) {
      bytesByName.set(name, (bytesByName.get(name) ?? 0n) + BigInt(bytes));
    }
  }

  const ranked = [...bytesByName].filter(([, bytes]) => bytes > 0n).sort(([name, bytes], [otherName, otherBytes]) => {
    if (bytes !== otherBytes) return bytes > otherBytes ? -1 : 1;
    return name < otherName ? -1 : name > otherName ? 1 : 0;
  });
  const total = ranked.reduce((sum, [, bytes]) => sum + bytes, 0n);
  const shown = ranked.length <= limit ? ranked : [
    ...ranked.slice(0, limit - 1),
    ['Other languages', ranked.slice(limit - 1).reduce((sum, [, bytes]) => sum + bytes, 0n)],
  ];
  return shown.map(([name, bytes]) => ({
    name,
    bytes,
    fraction: Number(bytes) / Number(total),
  }));
}

export function summarizeSnapshot(snapshot) {
  if (snapshot.status === 'pending') return null;
  if (snapshot.status !== 'ready') throw new TypeError('Expected a pending or validated ready GitHub snapshot');

  let totalContributions = 0n;
  let activeDays = 0;
  let longestStreak = 0;
  let streak = 0;
  for (const { count } of snapshot.contributions) {
    totalContributions += BigInt(count);
    if (count > 0) {
      activeDays++;
      streak++;
      longestStreak = Math.max(longestStreak, streak);
    } else {
      streak = 0;
    }
  }

  return {
    period: snapshot.period,
    totalContributions,
    activeDays,
    longestStreak,
    repositoryCount: snapshot.repositories.length,
    stars: snapshot.repositories.reduce((sum, { stars }) => sum + BigInt(stars), 0n),
    calendar: contributionCalendar(snapshot.contributions),
    languages: languageDistribution(snapshot.repositories),
  };
}

export function formatUtcDate(date) {
  const [year, month, day] = date.split('-');
  return months[Number(month) - 1] + ' ' + Number(day) + ', ' + year;
}

export function formatNumber(number) {
  return number.toLocaleString('en-US');
}
