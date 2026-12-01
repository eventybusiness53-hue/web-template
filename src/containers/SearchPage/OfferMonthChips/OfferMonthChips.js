import React from 'react';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../../util/reactIntl';
import { constructQueryParamName } from '../../../util/search';
import { OFFER_MONTH_KEY } from '../../../util/offers';

import css from './OfferMonthChips.module.css';

export const MONTHS_SHOWN = 6;

/**
 * The offer_month listing field, if it is set up as a searchable number in Console.
 *
 * @param {Array<Object>} listingFields config.listing.listingFields
 * @returns {Object|null}
 */
export const findOfferMonthField = listingFields =>
  (listingFields || []).find(
    f => f?.key === OFFER_MONTH_KEY && f?.filterConfig?.indexForSearch && f?.schemaType === 'long'
  ) || null;

/**
 * The next months, starting with the current one, as YYYYMM numbers.
 *
 * @param {Date} now
 * @param {number} count
 * @returns {Array<number>}
 */
export const upcomingMonths = (now = new Date(), count = MONTHS_SHOWN) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    return d.getFullYear() * 100 + d.getMonth() + 1;
  });

// Range filter with an exclusive upper bound: one month
const monthRange = month => `${month},${month + 1}`;
const monthFromParam = value => {
  const first = Number(String(value || '').split(',')[0]);
  return Number.isFinite(first) && first > 0 ? first : null;
};

/**
 * "When?" month chips on the search page. Shown only when offer_month is searchable,
 * so they never offer a filter that would not work.
 *
 * @component
 * @param {Object} props
 * @param {Array<Object>} props.listingFields config.listing.listingFields
 * @param {Object} props.urlQueryParams the current, valid search params
 * @param {Function} props.onChange receives the changed query params
 * @param {Date} [props.now]
 */
const OfferMonthChips = props => {
  const { listingFields, urlQueryParams, onChange, className, now } = props;
  const intl = useIntl();
  const field = findOfferMonthField(listingFields);
  if (!field) {
    return null;
  }
  const paramName = constructQueryParamName(field.key, field.scope);
  const selected = monthFromParam(urlQueryParams?.[paramName]);
  const months = upcomingMonths(now || new Date());

  const label = month =>
    intl.formatDate(new Date(Math.floor(month / 100), (month % 100) - 1, 1), {
      month: 'short',
      year: month === months[0] || Math.floor(month / 100) !== Math.floor(months[0] / 100)
        ? 'numeric'
        : undefined,
    });

  return (
    <div
      className={classNames(css.root, className)}
      role="group"
      aria-label={intl.formatMessage({ id: 'OfferMonthChips.label' })}
    >
      <button
        type="button"
        className={classNames(css.chip, { [css.selected]: !selected })}
        aria-pressed={!selected}
        onClick={() => onChange({ [paramName]: null })}
      >
        <FormattedMessage id="OfferMonthChips.any" />
      </button>
      {months.map(month => (
        <button
          key={month}
          type="button"
          className={classNames(css.chip, { [css.selected]: selected === month })}
          aria-pressed={selected === month}
          onClick={() => onChange({ [paramName]: selected === month ? null : monthRange(month) })}
        >
          {label(month)}
        </button>
      ))}
    </div>
  );
};

export default OfferMonthChips;
