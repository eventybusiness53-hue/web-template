import React, { useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { connect } from 'react-redux';
import classNames from 'classnames';

import { useConfiguration } from '../../context/configurationContext';
import { useRouteConfiguration } from '../../context/routeConfigurationContext';
import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatMoney } from '../../util/currency';
import { createResourceLocatorString } from '../../util/routes';
import { createSlug, LISTING_PAGE_PARAM_TYPE_DRAFT, parse } from '../../util/urlHelpers';
import {
  formatOfferDate,
  formatWholeDollars,
  getOfferDetails,
  parseIsoDate,
  toIsoDate,
} from '../../util/offers';
import { isScrollingDisabled } from '../../ducks/ui.duck';

import { H1, LayoutSingleColumn, NamedLink, Page, SecondaryButtonInline } from '../../components';

import TopbarContainer from '../TopbarContainer/TopbarContainer';
import FooterContainer from '../FooterContainer/FooterContainer';

import CreateOfferForm from './CreateOfferForm';
import {
  MONTH_NAMES,
  buildMonthCells,
  groupListingsByOfferDate,
  localTodayIso,
  offerStatus,
  shiftMonth,
} from './VenueCalendarPage.helpers';
import { createOfferDraft, getCalendarListings, toggleOfferOpen } from './VenueCalendarPage.duck';

import css from './VenueCalendarPage.module.css';

const WEEKDAY_IDS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const STATUS_CLASS = { live: 'live', paused: 'paused', draft: 'draft', pending: 'draft' };

const editParams = (listing, tab) => ({
  id: listing.id.uuid,
  slug: createSlug(listing.attributes.title || 'listing'),
  type: listing.attributes.state === 'draft' ? LISTING_PAGE_PARAM_TYPE_DRAFT : 'edit',
  tab,
});

/** One day in the month grid. */
const DayCell = props => {
  const { cell, isSelected, onSelect, intl } = props;
  const statuses = cell.offers.map(offerStatus);
  const hasLive = statuses.includes('live');
  const hasOther = !hasLive && statuses.length > 0;

  const label =
    cell.offers.length > 0
      ? intl.formatMessage({ id: 'VenueCalendarPage.dayOffers' }, { count: cell.offers.length })
      : cell.isPeakWithoutOffer
      ? intl.formatMessage({ id: 'VenueCalendarPage.dayNoOffer' })
      : '';

  return (
    <button
      type="button"
      className={classNames(css.day, {
        [css.dayLive]: hasLive,
        [css.dayOther]: hasOther,
        [css.dayPeak]: cell.isPeakWithoutOffer,
        [css.dayPast]: cell.isPast,
        [css.dayToday]: cell.isToday,
        [css.daySelected]: isSelected,
      })}
      aria-pressed={isSelected}
      aria-label={`${formatOfferDate(cell.iso)}${label ? `, ${label}` : ''}`}
      onClick={() => onSelect(cell.iso)}
    >
      <span className={css.dayNumber}>{cell.day}</span>
      {label ? <span className={css.dayLabel}>{label}</span> : null}
    </button>
  );
};

/** An offer on the selected date, with quick actions. */
const OfferItem = props => {
  const { listing, intl, onToggle, isToggling } = props;
  const status = offerStatus(listing);
  const { standardPrice, savingPercent } = getOfferDetails(listing);
  const price = listing.attributes.price;
  const canToggle = status === 'live' || status === 'paused';

  return (
    <li className={css.offerItem}>
      <div className={css.offerHead}>
        <span className={css.offerTitle}>{listing.attributes.title}</span>
        <span className={classNames(css.status, css[`status_${STATUS_CLASS[status]}`])}>
          <FormattedMessage id={`VenueCalendarPage.status.${status}`} />
        </span>
      </div>
      <p className={css.offerPrice}>
        {price ? <strong>{formatMoney(intl, price)}</strong> : null}
        {standardPrice ? (
          <span className={css.offerUsual}>
            <FormattedMessage
              id="VenueCalendarPage.usualPriceShort"
              values={{ price: formatWholeDollars(standardPrice, price?.currency) }}
            />
          </span>
        ) : null}
        {savingPercent ? (
          <span className={css.offerSaving}>
            <FormattedMessage
              id="VenueCalendarPage.saveBadge"
              values={{ percent: savingPercent }}
            />
          </span>
        ) : null}
      </p>
      <div className={css.offerActions}>
        <NamedLink
          name="EditListingPage"
          params={editParams(listing, status === 'draft' ? 'photos' : 'details')}
          className={css.textLink}
        >
          <FormattedMessage
            id={status === 'draft' ? 'VenueCalendarPage.finishDraft' : 'VenueCalendarPage.edit'}
          />
        </NamedLink>
        {status === 'live' ? (
          <NamedLink
            name="ListingPage"
            params={{ id: listing.id.uuid, slug: createSlug(listing.attributes.title || '') }}
            className={css.textLink}
          >
            <FormattedMessage id="VenueCalendarPage.view" />
          </NamedLink>
        ) : null}
        {canToggle ? (
          <SecondaryButtonInline
            className={css.toggleButton}
            inProgress={isToggling}
            onClick={() => onToggle({ listingId: listing.id, open: status === 'paused' })}
          >
            <FormattedMessage
              id={status === 'paused' ? 'VenueCalendarPage.reopen' : 'VenueCalendarPage.pause'}
            />
          </SecondaryButtonInline>
        ) : null}
      </div>
    </li>
  );
};

/**
 * Venue calendar: the venue's date offers on a month grid. Venues can pause, reopen or
 * edit offers, and publish a new offer for any upcoming date by copying the details of
 * one of their listings. Offers are placed using the offer_date listing field
 * (YYYY-MM-DD).
 *
 * @component
 * @returns {JSX.Element}
 */
export const VenueCalendarPageComponent = props => {
  const {
    listings,
    fetchInProgress,
    fetchError,
    togglingListingId,
    toggleError,
    createInProgress,
    createError,
    scrollingDisabled,
    onToggleOffer,
    onCreateOfferDraft,
  } = props;

  const intl = useIntl();
  const config = useConfiguration();
  const routes = useRouteConfiguration();
  const history = useHistory();
  const location = useLocation();

  // ?date=YYYY-MM-DD opens the calendar on that date (used by the venue dashboard)
  const linkedDate = parseIsoDate(parse(location?.search || '').date);
  const linkedIso = linkedDate
    ? toIsoDate(linkedDate.year, linkedDate.month, linkedDate.day)
    : null;

  const todayIso = localTodayIso();
  const today = parseIsoDate(todayIso);
  const startMonth = linkedDate || today;
  const [visibleMonth, setVisibleMonth] = useState({
    year: startMonth.year,
    month: startMonth.month,
  });
  const [selectedIso, setSelectedIso] = useState(linkedIso);

  const { byDate, undated } = groupListingsByOfferDate(listings);
  const cells = buildMonthCells(visibleMonth.year, visibleMonth.month, byDate, todayIso);
  const selectedOffers = selectedIso ? byDate[selectedIso] || [] : [];
  const selectedIsPast = selectedIso ? selectedIso < todayIso : false;
  const currency = config.currency;
  const monthLabel = `${MONTH_NAMES[visibleMonth.month - 1]} ${visibleMonth.year}`;

  const handleCreate = values => {
    const baseListing = listings.find(l => l.id.uuid === values.baseListingId);
    const standardPrice = values.standardPrice ? Number(values.standardPrice) : null;
    return onCreateOfferDraft({
      baseListing,
      offerDate: selectedIso,
      offerPrice: Number(values.offerPrice),
      standardPrice,
      currency,
    }).then(draft => {
      if (draft?.id) {
        history.push(
          createResourceLocatorString('EditListingPage', routes, editParams(draft, 'photos'), {})
        );
      }
    });
  };

  const title = intl.formatMessage({ id: 'VenueCalendarPage.title' });

  return (
    <Page title={title} scrollingDisabled={scrollingDisabled}>
      <LayoutSingleColumn topbar={<TopbarContainer />} footer={<FooterContainer />}>
        <div className={css.root}>
          <header className={css.header}>
            <div>
              <H1 className={css.title}>
                <FormattedMessage id="VenueCalendarPage.title" />
              </H1>
              <p className={css.subtitle}>
                <FormattedMessage id="VenueCalendarPage.subtitle" />
              </p>
            </div>
            <div className={css.monthNav}>
              <button
                type="button"
                className={css.monthButton}
                aria-label={intl.formatMessage({ id: 'VenueCalendarPage.previousMonth' })}
                onClick={() => setVisibleMonth(shiftMonth(visibleMonth, -1))}
              >
                ‹
              </button>
              <span className={css.monthLabel} aria-live="polite">
                {monthLabel}
              </span>
              <button
                type="button"
                className={css.monthButton}
                aria-label={intl.formatMessage({ id: 'VenueCalendarPage.nextMonth' })}
                onClick={() => setVisibleMonth(shiftMonth(visibleMonth, 1))}
              >
                ›
              </button>
            </div>
          </header>

          <ul className={css.legend}>
            <li>
              <span className={classNames(css.swatch, css.swatchLive)} />
              <FormattedMessage id="VenueCalendarPage.legendLive" />
            </li>
            <li>
              <span className={classNames(css.swatch, css.swatchOther)} />
              <FormattedMessage id="VenueCalendarPage.legendOther" />
            </li>
            <li>
              <span className={classNames(css.swatch, css.swatchPeak)} />
              <FormattedMessage id="VenueCalendarPage.legendPeak" />
            </li>
          </ul>

          {fetchError ? (
            <p className={css.error} role="alert">
              <FormattedMessage id="VenueCalendarPage.fetchError" />
            </p>
          ) : null}

          <div className={css.content}>
            <div className={css.calendar} aria-busy={fetchInProgress}>
              <div className={css.weekdays} aria-hidden="true">
                {WEEKDAY_IDS.map(id => (
                  <span key={id}>
                    <FormattedMessage id={`VenueCalendarPage.weekday.${id}`} />
                  </span>
                ))}
              </div>
              <div className={css.grid}>
                {cells.map((cell, i) =>
                  cell ? (
                    <DayCell
                      key={cell.iso}
                      cell={cell}
                      intl={intl}
                      isSelected={cell.iso === selectedIso}
                      onSelect={setSelectedIso}
                    />
                  ) : (
                    <span key={`empty-${i}`} className={css.dayEmpty} />
                  )
                )}
              </div>
            </div>

            <aside className={css.panel} aria-live="polite">
              {!selectedIso ? (
                <div className={css.panelEmpty}>
                  <p className={css.panelEyebrow}>
                    <FormattedMessage id="VenueCalendarPage.panelHintTitle" />
                  </p>
                  <p className={css.helpText}>
                    <FormattedMessage id="VenueCalendarPage.panelHint" />
                  </p>
                </div>
              ) : (
                <>
                  <p className={css.panelEyebrow}>
                    <FormattedMessage
                      id={
                        selectedOffers.length > 0
                          ? 'VenueCalendarPage.panelOffers'
                          : 'VenueCalendarPage.panelNoOffer'
                      }
                    />
                  </p>
                  <h2 className={css.panelDate}>{formatOfferDate(selectedIso)}</h2>

                  {selectedOffers.length > 0 ? (
                    <ul className={css.offerList}>
                      {selectedOffers.map(listing => (
                        <OfferItem
                          key={listing.id.uuid}
                          listing={listing}
                          intl={intl}
                          onToggle={onToggleOffer}
                          isToggling={togglingListingId?.uuid === listing.id.uuid}
                        />
                      ))}
                    </ul>
                  ) : null}
                  {toggleError ? (
                    <p className={css.error} role="alert">
                      <FormattedMessage id="VenueCalendarPage.toggleError" />
                    </p>
                  ) : null}

                  {selectedIsPast ? (
                    <p className={css.helpText}>
                      <FormattedMessage id="VenueCalendarPage.pastDate" />
                    </p>
                  ) : listings.length === 0 ? (
                    <p className={css.helpText}>
                      <FormattedMessage id="VenueCalendarPage.noListings" />{' '}
                      <NamedLink name="NewListingPage">
                        <FormattedMessage id="VenueCalendarPage.createFirstListing" />
                      </NamedLink>
                    </p>
                  ) : (
                    <div className={css.createSection}>
                      <h3 className={css.createTitle}>
                        <FormattedMessage
                          id={
                            selectedOffers.length > 0
                              ? 'VenueCalendarPage.addAnotherOffer'
                              : 'VenueCalendarPage.publishOffer'
                          }
                        />
                      </h3>
                      <CreateOfferForm
                        key={selectedIso}
                        baseListings={listings}
                        onSubmit={handleCreate}
                        inProgress={createInProgress}
                        error={createError}
                        currency={currency}
                      />
                    </div>
                  )}
                </>
              )}
            </aside>
          </div>

          {undated.length > 0 ? (
            <section className={css.undated} aria-labelledby="undated-heading">
              <h2 id="undated-heading" className={css.undatedTitle}>
                <FormattedMessage id="VenueCalendarPage.undatedTitle" />
              </h2>
              <p className={css.helpText}>
                <FormattedMessage id="VenueCalendarPage.undatedHelp" />
              </p>
              <ul className={css.undatedList}>
                {undated.map(listing => (
                  <li key={listing.id.uuid}>
                    <NamedLink
                      name="EditListingPage"
                      params={editParams(listing, 'details')}
                      className={css.textLink}
                    >
                      {listing.attributes.title}
                    </NamedLink>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </LayoutSingleColumn>
    </Page>
  );
};

const mapStateToProps = state => {
  const {
    fetchInProgress,
    fetchError,
    togglingListingId,
    toggleError,
    createInProgress,
    createError,
  } = state.VenueCalendarPage;
  return {
    listings: getCalendarListings(state),
    fetchInProgress,
    fetchError,
    togglingListingId,
    toggleError,
    createInProgress,
    createError,
    scrollingDisabled: isScrollingDisabled(state),
  };
};

const mapDispatchToProps = dispatch => ({
  onToggleOffer: params => dispatch(toggleOfferOpen(params)),
  onCreateOfferDraft: params =>
    dispatch(createOfferDraft(params))
      .unwrap()
      .catch(() => null),
});

const VenueCalendarPage = connect(
  mapStateToProps,
  mapDispatchToProps
)(VenueCalendarPageComponent);

export default VenueCalendarPage;
