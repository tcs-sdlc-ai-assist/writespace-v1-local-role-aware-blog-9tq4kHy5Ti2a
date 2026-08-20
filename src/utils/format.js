const DEFAULT_EXCERPT_LENGTH = 140;

/**
 * Formats an ISO timestamp as MMM DD, YYYY.
 *
 * @param {string|Date} value Date value to format.
 * @returns {string} Formatted date, or an empty string for an invalid value.
 */
export function formatDate(value) {
  if (
    (!value && value !== 0) ||
    (typeof value !== 'string' && !(value instanceof Date))
  ) {
    return '';
  }

  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Creates a compact, single-line excerpt from post content.
 *
 * @param {string} content Post content.
 * @param {number} [maxLength=140] Maximum content length before truncation.
 * @returns {string} Normalized excerpt with an ellipsis when truncated.
 */
export function getExcerpt(
  content,
  maxLength = DEFAULT_EXCERPT_LENGTH,
) {
  if (typeof content !== 'string') {
    return '';
  }

  const normalizedContent = content.trim().replace(/\s+/g, ' ');

  if (normalizedContent.length === 0) {
    return '';
  }

  const safeMaxLength =
    Number.isFinite(maxLength) && maxLength > 0
      ? Math.floor(maxLength)
      : DEFAULT_EXCERPT_LENGTH;

  if (normalizedContent.length <= safeMaxLength) {
    return normalizedContent;
  }

  return `${normalizedContent.slice(0, safeMaxLength).trimEnd()}…`;
}