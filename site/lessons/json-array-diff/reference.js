// Adapted from simonw/tools (Apache-2.0), json-diff.html.
function diffArrays(arr1, arr2, path) {
  const diffs = [];
  const maxLen = Math.max(arr1.length, arr2.length);

  for (let i = 0; i < maxLen; i++) {
    const currentPath = `${path}[${i}]`;
    const val1 = arr1[i];
    const val2 = arr2[i];

    if (i >= arr1.length) {
      // Element only in arr2 - added
      diffs.push({type: 'added', path: currentPath, value: val2});
    } else if (i >= arr2.length) {
      // Element only in arr1 - removed
      diffs.push({type: 'removed', path: currentPath, value: val1});
    } else if (typeof val1 !== typeof val2) {
      diffs.push({type: 'modified', path: currentPath, oldValue: val1, newValue: val2});
    } else if (typeof val1 === 'object' && val1 !== null && !Array.isArray(val1)) {
      // Both are objects - recursively diff
      diffs.push(...deepDiff(val1, val2, currentPath));
    } else if (Array.isArray(val1) && Array.isArray(val2)) {
      // Both are arrays - recursively diff arrays
      diffs.push(...diffArrays(val1, val2, currentPath));
    } else if (val1 !== val2) {
      diffs.push({type: 'modified', path: currentPath, oldValue: val1, newValue: val2});
    }
    // If val1 === val2, no diff needed (element unchanged)
  }

  return diffs;
}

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
      diffs.push(...diffArrays(val1, val2, currentPath));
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
