import React from 'react';
import classNames from 'classnames';

import { FormattedMessage } from '../../../util/reactIntl';
import { constructQueryParamName } from '../../../util/search';

import css from './OffersOnlyToggle.module.css';

// A listing is a date offer when the venue has entered its usual (standard) price
export const OFFER_FIELD_KEY = 'standard_price';
// Range filter with an exclusive upper bound, wide enough for any venue price
const OFFERS_ONLY_RANGE = '1,100000000';

/**
 * Find the standard_price listing field, if it is set up as a search filter in Console.
 *
 * @param {Array<Object>} listingFields config.listing.listingFields
 * @returns {Object|null}
 */
export const findOfferFilterField = listingFields =>
  (listingFields || []).find(
    f => f?.key === OFFER_FIELD_KEY && f?.filterConfig?.indexForSearch && f?.schemaType === 'long'
  ) || null;

/**
 * One-click "Date offers only" switch on the search page. Shows only when the
 * standard_price listing field is searchable, so it never offers a filter that
 * would not work.
 *
 * @component
 * @param {Object} props
 * @param {Array<Object>} props.listingFields config.listing.listingFields
 * @param {Object} props.urlQueryParams the current, valid search params
 * @param {Function} props.onChange receives the changed query params, e.g. { pub_standard_price: null }
 * @returns {JSX.Element|null}
 */
const OffersOnlyToggle = props => {
  const { listingFields, urlQueryParams, onChange, className } = props;
  const field = findOfferFilterField(listingFields);
  if (!field) {
    return null;
  }
  const paramName = constructQueryParamName(field.key, field.scope);
  const isOn = !!urlQueryParams?.[paramName];

  return (
    <button
      type="button"
      className={classNames(css.root, className, { [css.on]: isOn })}
      aria-pressed={isOn}
      onClick={() => onChange({ [paramName]: isOn ? null : OFFERS_ONLY_RANGE })}
    >
      <span className={css.dot} aria-hidden="true" />
      <FormattedMessage id="OffersOnlyToggle.label" />
    </button>
  );
};

export default OffersOnlyToggle;
