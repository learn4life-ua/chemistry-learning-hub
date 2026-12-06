// A stacked fraction for numeric substitutions, including units in both operands.
const escapeMathText = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export function workedFraction(numerator, denominator) {
  const top = escapeMathText(numerator);
  const bottom = escapeMathText(denominator);
  return `<math aria-label="${top} поділити на ${bottom}"><mfrac><mtext>${top}</mtext><mtext>${bottom}</mtext></mfrac></math>`;
}
