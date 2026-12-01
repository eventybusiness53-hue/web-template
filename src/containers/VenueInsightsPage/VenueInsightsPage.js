import React from 'react';
import { connect } from 'react-redux';

import { useConfiguration } from '../../context/configurationContext';
import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { getMarketplaceEntities } from '../../ducks/marketplaceData.duck';
import { isScrollingDisabled } from '../../ducks/ui.duck';

import { H1, IconSpinner, LayoutSingleColumn, NamedLink, Page } from '../../components';

import TopbarContainer from '../TopbarContainer/TopbarContainer';
import FooterContainer from '../FooterContainer/FooterContainer';

import {
  enquiriesByMonth,
  guestInsights,
  MONTHS_SHOWN,
  offerCounts,
  topListingsByEnquiries,
} from './VenueInsightsPage.helpers';
import { getInsightsListings } from './VenueInsightsPage.duck';

import css from './VenueInsightsPage.module.css';

const BAR_AREA_PX = 160;

const Metric = ({ labelId, value, noteId, noteValues }) => (
  <div className={css.metric}>
    <p className={css.metricLabel}>
      <FormattedMessage id={labelId} />
    </p>
    <p className={css.metricValue}>{value}</p>
    {noteId ? (
      <p className={css.metricNote}>
        <FormattedMessage id={noteId} values={noteValues} />
      </p>
    ) : null}
  </div>
);

/**
 * Venue insights: enquiries by month, which listings attract enquiries, what guests
 * tell the venue (group size, budget, date flexibility) and the state of its offers.
 *
 * @component
 * @returns {JSX.Element}
 */
export const VenueInsightsPageComponent = props => {
  const {
    listings,
    transactions,
    totalEnquiries,
    fetchInProgress,
    listingsError,
    enquiriesError,
    scrollingDisabled,
  } = props;
  const intl = useIntl();
  const config = useConfiguration();

  const months = enquiriesByMonth(transactions);
  const maxMonth = Math.max(1, ...months.map(m => m.count));
  const recent = months.reduce((sum, m) => sum + m.count, 0);
  const top = topListingsByEnquiries(transactions);
  const maxTop = Math.max(1, ...top.map(t => t.count));
  const guests = guestInsights(transactions);
  const offers = offerCounts(listings);
  const dash = '–';

  const budgetText =
    guests.averageBudget != null
      ? intl.formatNumber(guests.averageBudget, {
          style: 'currency',
          currency: config.currency || 'AUD',
          maximumFractionDigits: 0,
        })
      : dash;

  return (
    <Page
      title={intl.formatMessage({ id: 'VenueInsightsPage.title' })}
      scrollingDisabled={scrollingDisabled}
    >
      <LayoutSingleColumn topbar={<TopbarContainer />} footer={<FooterContainer />}>
        <div className={css.root}>
          <header className={css.header}>
            <div>
              <H1 className={css.title}>
                <FormattedMessage id="VenueInsightsPage.title" />
              </H1>
              <p className={css.subtitle}>
                <FormattedMessage
                  id="VenueInsightsPage.subtitle"
                  values={{ months: MONTHS_SHOWN }}
                />
              </p>
            </div>
            <NamedLink name="VenueDashboardPage" className={css.backLink}>
              <FormattedMessage id="VenueInsightsPage.backToDashboard" />
            </NamedLink>
          </header>

          {fetchInProgress && transactions.length === 0 ? (
            <div className={css.loading}>
              <IconSpinner />
            </div>
          ) : null}
          {enquiriesError ? (
            <p className={css.error} role="alert">
              <FormattedMessage id="VenueInsightsPage.enquiriesError" />
            </p>
          ) : null}
          {listingsError ? (
            <p className={css.error} role="alert">
              <FormattedMessage id="VenueInsightsPage.listingsError" />
            </p>
          ) : null}

          <div className={css.metrics}>
            <Metric
              labelId="VenueInsightsPage.metricEnquiries"
              value={recent}
              noteId={totalEnquiries != null ? 'VenueInsightsPage.metricEnquiriesNote' : null}
              noteValues={{ total: totalEnquiries }}
            />
            <Metric
              labelId="VenueInsightsPage.metricGroupSize"
              value={guests.averageGuests ?? dash}
              noteId="VenueInsightsPage.metricFromDetails"
              noteValues={{ count: guests.withDetails }}
            />
            <Metric
              labelId="VenueInsightsPage.metricFlexible"
              value={guests.flexiblePercent != null ? `${guests.flexiblePercent}%` : dash}
              noteId="VenueInsightsPage.metricFlexibleNote"
            />
            <Metric labelId="VenueInsightsPage.metricBudget" value={budgetText} />
          </div>

          <div className={css.columns}>
            <section className={css.card} aria-labelledby="by-month">
              <h2 id="by-month" className={css.cardTitle}>
                <FormattedMessage id="VenueInsightsPage.byMonthTitle" />
              </h2>
              <ol
                className={css.bars}
                aria-label={intl.formatMessage({ id: 'VenueInsightsPage.byMonthTitle' })}
              >
                {months.map(m => (
                  <li key={m.label} className={css.barItem}>
                    <span className={css.barValue}>{m.count}</span>
                    <span
                      className={css.bar}
                      style={{ height: `${Math.round((m.count / maxMonth) * BAR_AREA_PX)}px` }}
                      aria-hidden="true"
                    />
                    <span className={css.barLabel}>{m.label}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={css.card} aria-labelledby="top-listings">
              <h2 id="top-listings" className={css.cardTitle}>
                <FormattedMessage id="VenueInsightsPage.topListingsTitle" />
              </h2>
              {top.length === 0 ? (
                <p className={css.empty}>
                  <FormattedMessage id="VenueInsightsPage.noEnquiries" />
                </p>
              ) : (
                <ul className={css.rankList}>
                  {top.map(item => (
                    <li key={item.id} className={css.rankItem}>
                      <span className={css.rankTitle}>{item.title}</span>
                      <span className={css.rankTrack} aria-hidden="true">
                        <span
                          className={css.rankFill}
                          style={{ width: `${Math.round((item.count / maxTop) * 100)}%` }}
                        />
                      </span>
                      <span className={css.rankCount}>
                        <FormattedMessage
                          id="VenueInsightsPage.enquiryCount"
                          values={{ count: item.count }}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={css.offersCard} aria-labelledby="offers">
              <h2 id="offers" className={css.offersTitle}>
                <FormattedMessage id="VenueInsightsPage.offersTitle" />
              </h2>
              <dl className={css.offerStats}>
                <div>
                  <dt>
                    <FormattedMessage id="VenueInsightsPage.offersLive" />
                  </dt>
                  <dd>{offers.live}</dd>
                </div>
                <div>
                  <dt>
                    <FormattedMessage id="VenueInsightsPage.offersPaused" />
                  </dt>
                  <dd>{offers.paused}</dd>
                </div>
                <div>
                  <dt>
                    <FormattedMessage id="VenueInsightsPage.offersDraft" />
                  </dt>
                  <dd>{offers.draft}</dd>
                </div>
                <div>
                  <dt>
                    <FormattedMessage id="VenueInsightsPage.offersWithSaving" />
                  </dt>
                  <dd>{offers.withSaving}</dd>
                </div>
              </dl>
              <p className={css.offersTip}>
                <FormattedMessage id="VenueInsightsPage.offersTip" />
              </p>
              <NamedLink name="VenueCalendarPage" className={css.offersButton}>
                <FormattedMessage id="VenueInsightsPage.openCalendar" />
              </NamedLink>
            </section>
          </div>
        </div>
      </LayoutSingleColumn>
    </Page>
  );
};

const mapStateToProps = state => {
  const {
    transactionIds,
    totalEnquiries,
    fetchInProgress,
    listingsError,
    enquiriesError,
  } = state.VenueInsightsPage;
  return {
    listings: getInsightsListings(state),
    transactions: getMarketplaceEntities(
      state,
      transactionIds.map(id => ({ id, type: 'transaction' }))
    ),
    totalEnquiries,
    fetchInProgress,
    listingsError,
    enquiriesError,
    scrollingDisabled: isScrollingDisabled(state),
  };
};

const VenueInsightsPage = connect(mapStateToProps)(VenueInsightsPageComponent);

export default VenueInsightsPage;
