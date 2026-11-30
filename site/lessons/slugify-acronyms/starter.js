// Adapted from sindresorhus/slugify (MIT), index.js.
const decamelize = string => {
  return string
    // Separate capitalized words.
    .replace(/([A-Z]{2,})(\d+)/g, '$1 $2')
    .replace(/([a-z\d]+)([A-Z]{2,})/g, '$1 $2')

    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z\d]+)/g, '$1 $2');
};

// This workshop only uses ASCII examples, with the default '-' separator.
function solve(input) {
  return decamelize(input).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
}
