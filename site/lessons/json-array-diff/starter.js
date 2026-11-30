// Adapted from simonw/tools (Apache-2.0), json-diff.html.
function deepDiff(obj1, obj2, path = '') {
  const diffs = [];
  const allKeys = new Set([...Object.keys(obj1 || {}), ...Object.keys(obj2 || {})]);

  for (const key of allKeys) {
    const currentPath = path ? `${path}.${key}` : key;
    const val1 = obj1?.[key];
    const val2 = obj2?.[key];

    if (!(key in (obj1 || {}))) {
      diffs.push({type: 'added', path: currentPath, value: val2});
    } else if (!(key in (obj2 || {}))) {
      diffs.push({type: 'removed', path: currentPath, value: val1});
    } else if (typeof val1 !== typeof val2) {
      diffs.push({type: 'modified', path: currentPath, oldValue: val1, newValue: val2});
    } else if (typeof val1 === 'object' && val1 !== null && !Array.isArray(val1)) {
      diffs.push(...deepDiff(val1, val2, currentPath));
    } else if (Array.isArray(val1) && Array.isArray(val2)) {
      if (JSON.stringify(val1) !== JSON.stringify(val2)) {
        diffs.push({type: 'modified', path: currentPath, oldValue: val1, newValue: val2, isArray: true});
      }
    } else if (val1 !== val2) {
      diffs.push({type: 'modified', path: currentPath, oldValue: val1, newValue: val2});
    }
  }

  return diffs;
}

// The workshop reads paths and change types from the diff.
function solve([before, after]) {
  return deepDiff(before, after).map(({ path, type }) => [path, type]);
}
