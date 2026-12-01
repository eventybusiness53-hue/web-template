/**
 * QuickVenue reply time: how quickly a venue answers new enquiries.
 * Measured from the venue's own enquiries (dashboard) and saved to the venue's
 * profile publicData as `quickvenueReply`, so guests can see it on venue pages.
 */

export const REPLY_TIME_KEY = 'quickvenueReply';
export const MIN_REPLY_SAMPLES = 3;
export const REPLY_SAMPLE_TRANSACTIONS = 10;

const toTime = value => {
  const t = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
};

/**
 * Hours between the guest's first contact and the venue's first reply (a message or a
 * venue-side transition such as making an offer). Null when the venue has not replied.
 *
 * @param {Object} params
 * @param {Array<{createdAt: Date|string, by: string}>} params.transitions
 * @param {Array<{createdAt: Date|string, senderId: string}>} params.messages
 * @param {string} params.providerId UUID string of the venue user
 * @returns {number|null}
 */
export const firstReplyHours = ({ transitions = [], messages = [], providerId }) => {
  const startTimes = transitions.map(t => toTime(t.createdAt)).filter(t => t != null);
  if (startTimes.length === 0) return null;
  const startedAt = Math.min(...startTimes);

  const replyTimes = [
    ...messages.filter(m => m.senderId === providerId).map(m => toTime(m.createdAt)),
    ...transitions.filter(t => t.by === 'provider').map(t => toTime(t.createdAt)),
  ].filter(t => t != null && t >= startedAt);
  if (replyTimes.length === 0) return null;

  return (Math.min(...replyTimes) - startedAt) / 3600000;
};

/**
 * Median of the samples (hours), rounded to one decimal. Null when there are too few.
 *
 * @param {Array<number>} samples
 * @param {number} minSamples
 * @returns {number|null}
 */
export const medianReplyHours = (samples, minSamples = MIN_REPLY_SAMPLES) => {
  const valid = (samples || []).filter(s => Number.isFinite(s) && s >= 0).sort((a, b) => a - b);
  if (valid.length < minSamples) return null;
  const mid = Math.floor(valid.length / 2);
  const median = valid.length % 2 ? valid[mid] : (valid[mid - 1] + valid[mid]) / 2;
  return Math.round(median * 10) / 10;
};

/**
 * Which "Usually replies within …" phrase to use.
 *
 * @param {number} hours
 * @returns {'hour'|'fewHours'|'day'|'days'|null}
 */
export const replyTimeBucket = hours => {
  if (!Number.isFinite(hours) || hours < 0) return null;
  if (hours <= 1) return 'hour';
  if (hours <= 4) return 'fewHours';
  if (hours <= 24) return 'day';
  return 'days';
};

/**
 * Read the saved reply time from a user entity (e.g. a listing's author).
 *
 * @param {Object} user API user entity
 * @returns {{hours: number, samples: number}|null}
 */
export const getReplyTime = user => {
  const saved = user?.attributes?.profile?.publicData?.[REPLY_TIME_KEY];
  if (!saved || !Number.isFinite(saved.hours) || !(saved.samples >= MIN_REPLY_SAMPLES)) {
    return null;
  }
  return { hours: saved.hours, samples: saved.samples };
};
