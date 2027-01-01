// Both tickets named the same file before either was built.
module.exports = (finished, open) => open.names.some((f) => finished.names.includes(f));
