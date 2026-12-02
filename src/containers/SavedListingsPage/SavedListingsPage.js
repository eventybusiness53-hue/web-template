import React, { useState } from 'react';
import classNames from 'classnames';
import { connect } from 'react-redux';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { isOfferExpired } from '../../util/offers';
import { getListingsById } from '../../ducks/marketplaceData.duck';
import { isScrollingDisabled } from '../../ducks/ui.duck';
import { useConfiguration } from '../../context/configurationContext';

import {
  H1,
  IconSpinner,
  LayoutSingleColumn,
  ListingCard,
  NamedLink,
  Page,
} from '../../components';

import TopbarContainer from '../TopbarContainer/TopbarContainer';
import FooterContainer from '../FooterContainer/FooterContainer';
import SaveListingButton from '../SaveListingButton/SaveListingButton';
import MobileTabBar from '../MobileTabBar/MobileTabBar';

import CompareTable from './CompareTable';

import css from './SavedListingsPage.module.css';

/**
 * The guest's saved venues, most recently saved first. Each card keeps its heart, so a
 * venue can be removed here (and saved again until the page is reloaded).
 *
 * @component
 * @returns {JSX.Element}
 */
export const SavedListingsPageComponent = props => {
  const { listings, savedCount, fetchInProgress, fetchError, scrollingDisabled } = props;
  const intl = useIntl();
  const config = useConfiguration();
  const currency = config?.currency || 'AUD';
  const [view, setView] = useState('cards');
  const canCompare = listings.length >= 2;
  const showCompare = canCompare && view === 'compare';
  const unavailable = Math.max(0, savedCount - listings.length);

  return (
    <Page
      title={intl.formatMessage({ id: 'SavedListingsPage.title' })}
      scrollingDisabled={scrollingDisabled}
    >
      <LayoutSingleColumn topbar={<TopbarContainer />} footer={<FooterContainer />}>
        <div className={css.root}>
          <header className={css.header}>
            <H1 className={css.title}>
              <FormattedMessage id="SavedListingsPage.title" />
            </H1>
            <p className={css.subtitle}>
              <FormattedMessage id="SavedListingsPage.subtitle" />
            </p>
          </header>

          {fetchInProgress && listings.length === 0 ? (
            <div className={css.loading}>
              <IconSpinner />
            </div>
          ) : null}

          {fetchError ? (
            <p className={css.error} role="alert">
              <FormattedMessage id="SavedListingsPage.fetchError" />
            </p>
          ) : null}

          {!fetchInProgress && !fetchError && listings.length === 0 ? (
            <div className={css.empty}>
              <p className={css.emptyTitle}>
                <FormattedMessage id="SavedListingsPage.emptyTitle" />
              </p>
              <p className={css.emptyText}>
                <FormattedMessage id="SavedListingsPage.emptyText" />
              </p>
              <NamedLink name="SearchPage" className={css.emptyButton}>
                <FormattedMessage id="SavedListingsPage.browse" />
              </NamedLink>
            </div>
          ) : null}

          {canCompare ? (
            <div className={css.viewSwitch} role="group">
              {['cards', 'compare'].map(v => (
                <button
                  key={v}
                  type="button"
                  className={classNames(css.viewButton, { [css.viewSelected]: view === v })}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                >
                  <FormattedMessage id={`SavedListingsPage.view.${v}`} />
                </button>
              ))}
            </div>
          ) : null}

          {showCompare ? <CompareTable listings={listings} currency={currency} /> : null}

          {listings.length > 0 && !showCompare ? (
            <ul className={css.grid}>
              {listings.map(l => (
                <li key={l.id.uuid} className={css.item}>
                  <ListingCard
                    listing={l}
                    renderSizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    actionSlot={
                      <SaveListingButton listingId={l.id.uuid} listingTitle={l.attributes?.title} />
                    }
                  />
                  {isOfferExpired(l) ? (
                    <p className={css.ended}>
                      <FormattedMessage id="SavedListingsPage.offerEnded" />
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}

          {unavailable > 0 ? (
            <p className={css.unavailable}>
              <FormattedMessage
                id="SavedListingsPage.unavailable"
                values={{ count: unavailable }}
              />
            </p>
          ) : null}
        </div>
      </LayoutSingleColumn>
      <MobileTabBar active="saved" />
    </Page>
  );
};

const mapStateToProps = state => {
  const { listingIds, savedCount, fetchInProgress, fetchError } = state.SavedListingsPage;
  return {
    listings: getListingsById(state, listingIds),
    savedCount,
    fetchInProgress,
    fetchError,
    scrollingDisabled: isScrollingDisabled(state),
  };
};

const SavedListingsPage = connect(mapStateToProps)(SavedListingsPageComponent);

export default SavedListingsPage;
