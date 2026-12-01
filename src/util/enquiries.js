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

/**
 * Clean up the QuickVenue enquiry details a guest entered at checkout.
 *
 * @param {Object} values form values
 * @param {string|number} [values.guests]
 * @param {string|number} [values.budget]
 * @param {'yes'|'no'} [values.dateFlexible]
 * @returns {{guests?: number, budget?: number, dateFlexible?: boolean}}
 */
export const pickEnquiryDetails = values => {
  const toPositiveInt = v => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  const details = {
    guests: toPositiveInt(values?.guests),
    budget: toPositiveInt(values?.budget),
    dateFlexible:
      values?.dateFlexible === 'yes' ? true : values?.dateFlexible === 'no' ? false : undefined,
  };
  return Object.fromEntries(Object.entries(details).filter(([, v]) => v !== undefined));
};

/**
 * Put a one-line summary of the enquiry details above the guest's own message, so the
 * venue sees them in the conversation. Returns the message unchanged without details.
 *
 * @param {string} summary e.g. "Guests: 80 · Budget: $8,000 · Date flexible: Yes"
 * @param {string} message the guest's message
 * @returns {string}
 */
export const composeEnquiryMessage = (summary, message) => {
  const trimmed = (message || '').trim();
  return summary ? `${summary}\n\n${trimmed}` : trimmed;
};

/**
 * One-line summary of the enquiry details, e.g. "Guests: 80 · Budget: $8,000 · Date flexible: Yes".
 *
 * @param {Object} intl react-intl object
 * @param {{guests?: number, budget?: number, dateFlexible?: boolean}} details
 * @param {string} currency ISO 4217, e.g. AUD
 * @returns {string} empty when there are no details
 */
export const buildEnquirySummary = (intl, details, currency = 'AUD') =>
  [
    details?.guests
      ? intl.formatMessage(
          { id: 'CheckoutPageWithInquiryProcess.summaryGuests' },
          { guests: details.guests }
        )
      : null,
    details?.budget
      ? intl.formatMessage(
          { id: 'CheckoutPageWithInquiryProcess.summaryBudget' },
          {
            budget: intl.formatNumber(details.budget, {
              style: 'currency',
              currency,
              maximumFractionDigits: 0,
            }),
          }
        )
      : null,
    details?.dateFlexible != null
      ? intl.formatMessage(
          { id: 'CheckoutPageWithInquiryProcess.summaryFlexible' },
          { flexible: details.dateFlexible ? 'yes' : 'no' }
        )
      : null,
  ]
    .filter(Boolean)
    .join(' · ');
