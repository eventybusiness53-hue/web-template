/**
 * Helpers for QuickVenue enquiries (Sharetribe transactions seen from the venue side).
 */

/**
 * How long an enquiry has been waiting, in whole hours or days.
 *
 * @param {Date} since
 * @param {Date} now
 * @returns {{unit: 'minutes'|'hours'|'days', value: number}|null}
 */
export const waitingTime = (since, now = new Date()) => {
  if (!(since instanceof Date) || Number.isNaN(since.getTime())) {
    return null;
  }
  const minutes = Math.max(0, Math.floor((now.getTime() - since.getTime()) / 60000));
  if (minutes < 60) return { unit: 'minutes', value: minutes };
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return { unit: 'hours', value: hours };
  return { unit: 'days', value: Math.floor(hours / 24) };
};

// QuickVenue enquiry filters, based on the transaction state data
export const STATUS_FILTERS = ['all', 'needsReply', 'inProgress', 'closed'];
export const matchesStatusFilter = (filter, stateData) => {
  if (!stateData) return false;
  if (filter === 'needsReply') return !!stateData.actionNeeded;
  if (filter === 'inProgress') return !stateData.actionNeeded && !stateData.isFinal;
  if (filter === 'closed') return !!stateData.isFinal;
  return true;
};
