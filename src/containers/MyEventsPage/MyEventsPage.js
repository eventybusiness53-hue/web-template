import React from 'react';
import classNames from 'classnames';
import { connect } from 'react-redux';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatOfferDate, formatWholeDollars, todayIsoDate } from '../../util/offers';
import { getMarketplaceEntities } from '../../ducks/marketplaceData.duck';
import { isScrollingDisabled } from '../../ducks/ui.duck';
import { getProcess, resolveLatestProcessName } from '../../transactions/transaction';

import {
  H1,
  IconSpinner,
  LayoutSingleColumn,
  NamedLink,
  Page,
  ResponsiveImage,
} from '../../components';

import TopbarContainer from '../TopbarContainer/TopbarContainer';
import FooterContainer from '../FooterContainer/FooterContainer';
import MobileTabBar from '../MobileTabBar/MobileTabBar';

import { eventSaving, eventStatus, splitEvents } from './MyEventsPage.helpers';

import css from './MyEventsPage.module.css';

const stateNameOf = tx => {
  try {
    const processName = resolveLatestProcessName(tx?.attributes?.processName);
    return getProcess(processName).getState(tx);
  } catch (e) {
    return null;
  }
};

/** Turns a transaction into what the page shows for one event. */
export const toEvent = tx => {
  const listing = tx.listing;
  const status = eventStatus(stateNameOf(tx));
  return {
    id: tx.id.uuid,
    title: listing?.attributes?.title || '',
    venueName: tx.provider?.attributes?.profile?.displayName || '',
    offerDate: listing?.attributes?.publicData?.offer_date,
    image: listing?.images?.[0],
    status,
    saving: eventSaving(listing),
    currency: listing?.attributes?.price?.currency || 'AUD',
  };
};

const EventRow = ({ event }) => (
  <li>
    <NamedLink name="OrderDetailsPage" params={{ id: event.id }} className={css.row}>
      <span className={css.thumb}>
        {event.image ? (
          <ResponsiveImage
            rootClassName={css.thumbImage}
            alt=""
            image={event.image}
            variants={['square-small', 'square-small2x']}
            sizes="88px"
          />
        ) : null}
      </span>
      <span className={css.rowMain}>
        <span className={css.rowDate}>
          {event.offerDate ? formatOfferDate(event.offerDate) : null}
        </span>
        <span className={css.rowTitle}>{event.title}</span>
        <span className={css.rowVenue}>{event.venueName}</span>
      </span>
      <span className={css.rowSide}>
        <span className={classNames(css.status, css[`status_${event.status}`])}>
          <FormattedMessage id={`MyEventsPage.status.${event.status}`} />
        </span>
        {event.saving ? (
          <span className={css.saving}>
            <FormattedMessage
              id="MyEventsPage.saving"
              values={{ amount: formatWholeDollars(event.saving, event.currency) }}
            />
          </span>
        ) : null}
      </span>
    </NamedLink>
  </li>
);

/**
 * "My events": every enquiry and booking a guest has made, upcoming first, with where each
 * one stands and how much the date offer saves.
 *
 * @component
 */
export const MyEventsPageComponent = props => {
  const { transactions, fetchInProgress, fetchError, scrollingDisabled } = props;
  const intl = useIntl();
  const events = transactions.map(toEvent);
  const { upcoming, past } = splitEvents(events, todayIsoDate());
  const bookedSaving = events
    .filter(e => e.status === 'booked' || e.status === 'done')
    .reduce((sum, e) => sum + (e.saving || 0), 0);
  const currency = events[0]?.currency || 'AUD';
  const openCount = upcoming.filter(e => e.status !== 'closed').length;

  return (
    <Page
      title={intl.formatMessage({ id: 'MyEventsPage.title' })}
      scrollingDisabled={scrollingDisabled}
    >
      <LayoutSingleColumn topbar={<TopbarContainer />} footer={<FooterContainer />}>
        <div className={css.root}>
          <header className={css.header}>
            <H1 className={css.title}>
              <FormattedMessage id="MyEventsPage.title" />
            </H1>
            <p className={css.subtitle}>
              <FormattedMessage id="MyEventsPage.subtitle" />
            </p>
          </header>

          {events.length > 0 ? (
            <dl className={css.stats}>
              <div className={css.stat}>
                <dt>
                  <FormattedMessage id="MyEventsPage.statUpcoming" />
                </dt>
                <dd>{openCount}</dd>
              </div>
              <div className={css.stat}>
                <dt>
                  <FormattedMessage id="MyEventsPage.statSaved" />
                </dt>
                <dd>{formatWholeDollars(bookedSaving, currency)}</dd>
              </div>
            </dl>
          ) : null}

          {fetchInProgress && events.length === 0 ? (
            <div className={css.loading}>
              <IconSpinner />
            </div>
          ) : null}

          {fetchError ? (
            <p className={css.error} role="alert">
              <FormattedMessage id="MyEventsPage.fetchError" />
            </p>
          ) : null}

          {!fetchInProgress && !fetchError && events.length === 0 ? (
            <div className={css.empty}>
              <h2 className={css.emptyTitle}>
                <FormattedMessage id="MyEventsPage.emptyTitle" />
              </h2>
              <p className={css.emptyText}>
                <FormattedMessage id="MyEventsPage.emptyText" />
              </p>
              <NamedLink name="SearchPage" className={css.emptyButton}>
                <FormattedMessage id="MyEventsPage.emptyButton" />
              </NamedLink>
            </div>
          ) : null}

          {upcoming.length > 0 ? (
            <section className={css.section} aria-labelledby="events-upcoming">
              <h2 id="events-upcoming" className={css.sectionTitle}>
                <FormattedMessage id="MyEventsPage.upcoming" />
              </h2>
              <ul className={css.list}>
                {upcoming.map(e => (
                  <EventRow key={e.id} event={e} />
                ))}
              </ul>
            </section>
          ) : null}

          {past.length > 0 ? (
            <section className={css.section} aria-labelledby="events-past">
              <h2 id="events-past" className={css.sectionTitle}>
                <FormattedMessage id="MyEventsPage.past" />
              </h2>
              <ul className={css.list}>
                {past.map(e => (
                  <EventRow key={e.id} event={e} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </LayoutSingleColumn>
      <MobileTabBar active="enquiries" />
    </Page>
  );
};

const mapStateToProps = state => {
  const { transactionRefs, fetchInProgress, fetchError } = state.MyEventsPage;
  return {
    transactions: getMarketplaceEntities(state, transactionRefs),
    fetchInProgress,
    fetchError,
    scrollingDisabled: isScrollingDisabled(state),
  };
};

const MyEventsPage = connect(mapStateToProps)(MyEventsPageComponent);

export default MyEventsPage;
