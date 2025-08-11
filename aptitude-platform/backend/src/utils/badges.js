export function evaluateBadges({ accuracyPct, avgTimeMs, streakDays, totalCorrect }) {
  const badges = [];
  if (accuracyPct >= 90) badges.push('accuracy_90');
  if (accuracyPct >= 75) badges.push('accuracy_75');
  if (avgTimeMs > 0 && avgTimeMs <= 15000) badges.push('speedster');
  if (streakDays >= 3) badges.push('streak_3');
  if (streakDays >= 7) badges.push('streak_7');
  if (totalCorrect >= 100) badges.push('centurion');
  return badges;
}