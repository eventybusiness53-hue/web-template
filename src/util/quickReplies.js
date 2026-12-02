/**
 * QuickVenue quick replies: message templates a venue can drop into a conversation.
 * Saved ones live in the venue user's privateData.
 */
export const QUICK_REPLIES_KEY = 'quickReplies';
export const MAX_QUICK_REPLIES = 8;
export const MAX_QUICK_REPLY_LENGTH = 1000;

/**
 * @param {Object} currentUser
 * @returns {Array<{id: string, text: string}>}
 */
export const getQuickReplies = currentUser => {
  const saved = currentUser?.attributes?.profile?.privateData?.[QUICK_REPLIES_KEY];
  return Array.isArray(saved)
    ? saved.filter(r => r && typeof r.id === 'string' && typeof r.text === 'string')
    : [];
};

/**
 * Adds a reply at the front, skipping duplicates and keeping at most MAX_QUICK_REPLIES.
 *
 * @param {Array<{id: string, text: string}>} replies
 * @param {string} text
 * @param {string} id
 * @returns {Array<{id: string, text: string}>}
 */
export const addQuickReply = (replies, text, id) => {
  const clean = String(text || '')
    .trim()
    .slice(0, MAX_QUICK_REPLY_LENGTH);
  if (!clean || replies.some(r => r.text === clean)) {
    return replies;
  }
  return [{ id, text: clean }, ...replies].slice(0, MAX_QUICK_REPLIES);
};

/**
 * @param {Array<{id: string, text: string}>} replies
 * @param {string} id
 * @returns {Array<{id: string, text: string}>}
 */
export const removeQuickReply = (replies, id) => replies.filter(r => r.id !== id);

/**
 * A short label for a reply chip: the first few words.
 *
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export const quickReplyLabel = (text, maxLength = 36) => {
  const oneLine = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  return oneLine.length > maxLength ? `${oneLine.slice(0, maxLength - 1).trimEnd()}…` : oneLine;
};
