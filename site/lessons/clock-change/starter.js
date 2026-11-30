// Adapted from simonw/tools (Apache-2.0), california-clock-change.html.
function getYearChanges(y) {
    // Second Sunday in March
    const springForward = new Date(y, 2, 1 + (14 - new Date(y, 2, 1).getDay()));
    // First Sunday in November
    const fallBack = new Date(y, 10, 1 + (7 - new Date(y, 10, 1).getDay()));
    return [
        { date: springForward, isSpringForward: true },
        { date: fallBack, isSpringForward: false }
    ];
}

// The workshop needs only month and day, so the test is independent of time zone.
function solve(year) {
  return getYearChanges(year).map(({ date }) => [date.getMonth() + 1, date.getDate()]);
}
