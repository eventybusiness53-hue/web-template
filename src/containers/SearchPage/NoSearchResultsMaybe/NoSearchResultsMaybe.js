import React from 'react';

import { FormattedMessage } from '../../../util/reactIntl';

import { NamedLink } from '../../../components';

import css from './NoSearchResultsMaybe.module.css';

const OCCASIONS = [
  { category: 'wedding', messageId: 'NoSearchResultsMaybe.occasionWedding' },
  { category: 'celebration', messageId: 'NoSearchResultsMaybe.occasionCelebration' },
  { category: 'corporate', messageId: 'NoSearchResultsMaybe.occasionCorporate' },
  { category: 'dry-hire', messageId: 'NoSearchResultsMaybe.occasionDryHire' },
];

/**
 * Shown when a search has nothing to show: no results at all, or only date offers whose
 * date has passed (they are hidden). Instead of a dead end it explains why and offers the
 * next steps: remove filters (including "Date offers only"), or browse by occasion.
 *
 * @component
 * @param {Object} props
 * @param {boolean} props.listingsAreLoaded
 * @param {number} props.totalItems results the search returned
 * @param {number?} props.visibleItems results left after hiding past offers
 * @param {Object} props.location
 * @param {Function} props.resetAll clears every filter
 * @param {boolean} props.showCreateListingsLink
 * @returns {JSX.Element|null}
 */
const NoSearchResultsMaybe = props => {
  const {
    listingsAreLoaded,
    totalItems,
    visibleItems,
    location,
    resetAll,
    showCreateListingsLink,
  } = props;
  const nothingVisible = totalItems === 0 || visibleItems === 0;
  const hasNoResult = listingsAreLoaded && nothingVisible;
  const search = location.search || '';
  const hasSearchParams = search.length > 0;
  const offersOnly = search.includes('pub_standard_price');

  if (!hasNoResult) {
    return null;
  }

  return (
    <div className={css.noSearchResults} role="status">
      <p className={css.title}>
        <FormattedMessage
          id={offersOnly ? 'NoSearchResultsMaybe.titleOffers' : 'NoSearchResultsMaybe.title'}
        />
      </p>
      <p className={css.text}>
        <FormattedMessage
          id={offersOnly ? 'NoSearchResultsMaybe.textOffers' : 'NoSearchResultsMaybe.text'}
        />
      </p>

      <div className={css.actions}>
        {hasSearchParams ? (
          <button type="button" className={css.primaryButton} onClick={e => resetAll(e)}>
            <FormattedMessage
              id={offersOnly ? 'NoSearchResultsMaybe.showAllVenues' : 'SearchPage.resetAllFilters'}
            />
          </button>
        ) : null}
      </div>

      <p className={css.browseLabel}>
        <FormattedMessage id="NoSearchResultsMaybe.browseByOccasion" />
      </p>
      <ul className={css.chips}>
        {OCCASIONS.map(o => (
          <li key={o.category}>
            <NamedLink
              name="SearchPage"
              to={{ search: `?pub_categoryLevel1=${o.category}` }}
              className={css.chip}
            >
              <FormattedMessage id={o.messageId} />
            </NamedLink>
          </li>
        ))}
      </ul>

      {showCreateListingsLink ? (
        <p className={css.venueLine}>
          <FormattedMessage id="NoSearchResultsMaybe.venuePrompt" />{' '}
          <NamedLink className={css.createListingLink} name="NewListingPage">
            <FormattedMessage id="SearchPage.createListing" />
          </NamedLink>
        </p>
      ) : null}
    </div>
  );
};

export default NoSearchResultsMaybe;
