// Adapted from simonw/tools (Apache-2.0), california-clock-change.html.
function getYearChanges(y) {
    // Second Sunday in March (treat Sunday as 7 so the formula works when the 1st is a Sunday)
    const marchDay = new Date(y, 2, 1).getDay() || 7;
    const springForward = new Date(y, 2, 1 + (14 - marchDay));
    // First Sunday in November
    const novDay = new Date(y, 10, 1).getDay() || 7;
    const fallBack = new Date(y, 10, 1 + (7 - novDay));
    return [
        { date: springForward, isSpringForward: true },
        { date: fallBack, isSpringForward: false }
    ];
}

// The workshop needs only month and day, so the test is independent of time zone.
function solve(year) {
  return getYearChanges(year).map(({ date }) => [date.getMonth() + 1, date.getDate()]);
}
