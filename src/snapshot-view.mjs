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

export function aggregateLanguages(repositories) {
  const byName = new Map();
  for (const { languages } of repositories) {
    for (const { name, bytes, color } of languages) {
      const previous = byName.get(name);
      if (previous?.color && color && previous.color !== color) {
        throw new TypeError('Conflicting GitHub language colors.');
      }
      byName.set(name, { name, bytes: (previous?.bytes ?? 0n) + BigInt(bytes), color: previous?.color ?? color ?? null });
    }
  }

  return [...byName.values()].filter(({ bytes }) => bytes > 0n).sort((a, b) => {
    if (a.bytes !== b.bytes) return a.bytes > b.bytes ? -1 : 1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
}

export function languageDistribution(repositories, limit = 6) {
  const ranked = aggregateLanguages(repositories);
  const total = ranked.reduce((sum, { bytes }) => sum + bytes, 0n);
  const shown = ranked.length <= limit ? ranked : [
    ...ranked.slice(0, limit - 1),
    { name: 'Other languages', color: null, bytes: ranked.slice(limit - 1).reduce((sum, { bytes }) => sum + bytes, 0n) },
  ];
  return shown.map(({ name, bytes, color }) => ({
    name, bytes, fraction: Number(bytes) / Number(total), ...(color ? { color } : {}),
  }));
}

export function roundedLanguageShares(languages) {
  const total = languages.reduce((sum, { bytes }) => sum + bytes, 0n);
  if (total === 0n) return [];

  const shares = languages.map(({ bytes }) => Number(bytes * 1_000n / total));
  const rank = languages.map(({ bytes }, index) => ({ index, remainder: bytes * 1_000n % total }))
    .sort((a, b) => a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1);
  const left = 1_000 - shares.reduce((sum, share) => sum + share, 0);
  for (const { index } of rank.slice(0, left)) shares[index]++;
  return shares;
}

export function activityMetrics(contributions) {
  let totalContributions = 0n;
  let activeDays = 0;
  let longestStreak = 0;
  let streak = 0;
  for (const { count } of contributions) {
    totalContributions += BigInt(count);
    if (count > 0) {
      activeDays++;
      streak++;
      longestStreak = Math.max(longestStreak, streak);
    } else {
      streak = 0;
    }
  }
  return { totalContributions, activeDays, longestStreak };
}

export function summarizeSnapshot(snapshot) {
  if (snapshot.status === 'pending') return null;
  if (snapshot.status !== 'ready') throw new TypeError('Expected a pending or validated ready GitHub snapshot');

  const metrics = snapshot.metrics;
  return {
    period: snapshot.period,
    fetchedAt: snapshot.fetchedAt,
    ...(metrics ? {
      totalContributions: BigInt(metrics.totalContributions),
      activeDays: metrics.activeDays,
      longestStreak: metrics.longestStreak,
      repositoryCount: metrics.repositoryCount,
      stars: BigInt(metrics.stars),
    } : {
      ...activityMetrics(snapshot.contributions),
      repositoryCount: snapshot.repositories.length,
      stars: snapshot.repositories.reduce((sum, { stars }) => sum + BigInt(stars), 0n),
    }),
    calendar: contributionCalendar(snapshot.contributions),
    languages: languageDistribution(snapshot.repositories),
  };
}

export function calculateBounty(totalContributions, multiplier) {
  return BigInt(totalContributions) * BigInt(multiplier);
}

export function formatUtcDate(date) {
  const [year, month, day] = date.split('-');
  return months[Number(month) - 1] + ' ' + Number(day) + ', ' + year;
}

export function formatNumber(number) {
  return number.toLocaleString('en-US');
}
