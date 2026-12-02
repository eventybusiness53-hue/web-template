import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../../util/reactIntl';
import { createResourceLocatorString } from '../../../util/routes';
import { createSlug } from '../../../util/urlHelpers';
import { useRouteConfiguration } from '../../../context/routeConfigurationContext';
import { useConfiguration } from '../../../context/configurationContext';
import { getOfferDetails, todayIsoDate } from '../../../util/offers';
import { constructQueryParamName } from '../../../util/search';
import { NamedLink, ResponsiveImage } from '../../../components';
import CategoryBar from '../../CategoryBar/CategoryBar';
import {
  findOfferMonthField,
  upcomingMonths,
} from '../../SearchPage/OfferMonthChips/OfferMonthChips';
import { saveSearchGuests } from '../../EnquiryDetailsFields/searchGuests';

import heroGardenCeremony from '../../../assets/quickvenue/hero-garden-ceremony.jpg';
import heroCourtyard from '../../../assets/quickvenue/hero-courtyard.jpg';
import heroCoupleArch from '../../../assets/quickvenue/hero-couple-arch.jpg';
import occasionWedding from '../../../assets/quickvenue/occasion-wedding.jpg';
import occasionCelebration from '../../../assets/quickvenue/occasion-celebration.jpg';
import occasionCorporate from '../../../assets/quickvenue/occasion-corporate.jpg';

import SectionUpcomingOffers, { SectionOffersGrid } from './SectionUpcomingOffers';
import { daysUntil } from './upcomingOffers';
import { useUpcomingOffers } from './useUpcomingOffers';

import css from './QuickVenueSections.module.css';

/**
 * QuickVenue home page sections ("polished marketplace" design).
 *
 * Custom PageBuilder sections that LandingPage.js injects into the Console-managed landing
 * page (Build > Content > Pages > landing-page).
 */

const OCCASIONS = ['wedding', 'celebration', 'corporate', 'dry-hire'];

// Venue capacity fields QuickVenue recognises, in order of preference
const CAPACITY_KEYS = ['max_guests', 'capacity', 'guest_capacity', 'maxGuests'];

/**
 * The venue capacity listing field, if it is set up as a searchable number in Console.
 * With it, the guests typed into the search only show venues that fit them.
 *
 * @param {Array<Object>} listingFields
 * @returns {Object|null}
 */
export const findCapacityField = listingFields => {
  const fields = (listingFields || []).filter(
    f => f?.schemaType === 'long' && f?.filterConfig?.indexForSearch
  );
  for (const key of CAPACITY_KEYS) {
    const found = fields.find(f => f.key === key);
    if (found) return found;
  }
  return null;
};

/** The large four-part search bar under the header: occasion, where, when, guests. */
export const SectionQuickVenueSearch = props => {
  const { sectionId } = props;
  const intl = useIntl();
  const history = useHistory();
  const routes = useRouteConfiguration();
  const config = useConfiguration();
  const monthField = findOfferMonthField(config?.listing?.listingFields);
  const capacityField = findCapacityField(config?.listing?.listingFields);
  const [values, setValues] = useState({ occasion: '', where: '', month: '', guests: '' });
  const set = key => e => setValues({ ...values, [key]: e.target.value });

  const onSubmit = e => {
    e.preventDefault();
    const month = Number(values.month);
    const guests = Math.round(Number(values.guests));
    const query = {
      ...(guests > 0 && capacityField
        ? { [constructQueryParamName(capacityField.key, capacityField.scope)]: `${guests},` }
        : {}),
      ...(values.occasion ? { pub_categoryLevel1: values.occasion } : {}),
      ...(values.where.trim() ? { keywords: values.where.trim() } : {}),
      ...(month && monthField
        ? { [constructQueryParamName(monthField.key, monthField.scope)]: `${month},${month + 1}` }
        : {}),
    };
    saveSearchGuests(values.guests);
    history.push(createResourceLocatorString('SearchPage', routes, {}, query));
  };
  const monthLabel = m =>
    intl.formatDate(new Date(Math.floor(m / 100), (m % 100) - 1, 1), {
      month: 'long',
      year: 'numeric',
    });

  return (
    <section id={sectionId} className={css.searchRow}>
      <form className={css.searchBar} onSubmit={onSubmit} role="search">
        <label className={css.seg}>
          <span className={css.segLabel}>
            <FormattedMessage id="QuickVenueHome.searchOccasion" />
          </span>
          <select className={css.segInput} value={values.occasion} onChange={set('occasion')}>
            <option value="">
              {intl.formatMessage({ id: 'QuickVenueHome.searchAnyOccasion' })}
            </option>
            {OCCASIONS.map(o => (
              <option key={o} value={o}>
                {intl.formatMessage({ id: `QuickVenueHome.searchOccasion.${o}` })}
              </option>
            ))}
          </select>
        </label>
        <span className={css.segDivider} aria-hidden="true" />
        <label className={css.seg}>
          <span className={css.segLabel}>
            <FormattedMessage id="QuickVenueHome.searchWhere" />
          </span>
          <input
            className={css.segInput}
            value={values.where}
            onChange={set('where')}
            placeholder={intl.formatMessage({ id: 'QuickVenueHome.searchWherePlaceholder' })}
          />
        </label>
        <span className={css.segDivider} aria-hidden="true" />
        <label className={css.seg}>
          <span className={css.segLabel}>
            <FormattedMessage id="QuickVenueHome.searchWhen" />
          </span>
          <select className={css.segInput} value={values.month} onChange={set('month')}>
            <option value="">{intl.formatMessage({ id: 'QuickVenueHome.searchAnyDate' })}</option>
            {monthField
              ? upcomingMonths(new Date(), 12).map(m => (
                  <option key={m} value={m}>
                    {monthLabel(m)}
                  </option>
                ))
              : null}
          </select>
        </label>
        <span className={css.segDivider} aria-hidden="true" />
        <label className={classNames(css.seg, css.segGuests)}>
          <span className={css.segLabel}>
            <FormattedMessage id="QuickVenueHome.searchGuests" />
          </span>
          <input
            className={css.segInput}
            type="number"
            min="1"
            inputMode="numeric"
            value={values.guests}
            onChange={set('guests')}
            placeholder={intl.formatMessage({ id: 'QuickVenueHome.searchGuestsPlaceholder' })}
          />
        </label>
        <button type="submit" className={css.searchButton}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={css.searchIcon}>
            <circle cx="7" cy="7" r="5" />
            <path d="M11 11l3.5 3.5" />
          </svg>
          <FormattedMessage id="QuickVenueHome.searchButton" />
        </button>
      </form>
    </section>
  );
};

/** Category icons, with Offers only and Filters on the right. */
export const SectionQuickVenueCategories = props => (
  <section id={props.sectionId} className={css.categories}>
    <div className={css.categoriesInner}>
      <CategoryBar compact className={css.categoryBar} />
      <div className={css.categoryActions}>
        <NamedLink
          name="SearchPage"
          to={{ search: '?pub_standard_price=1,100000000' }}
          className={css.chip}
        >
          <FormattedMessage id="QuickVenueHome.offersOnly" />
          <span className={css.toggle} aria-hidden="true" />
        </NamedLink>
        <NamedLink name="SearchPage" className={css.chip}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={css.chipIcon}>
            <path d="M2 4h12M4.5 8h7M7 12h2" />
          </svg>
          <FormattedMessage id="QuickVenueHome.filters" />
        </NamedLink>
      </div>
    </div>
  </section>
);

/** Live offer card floating on the hero: the soonest real offer. */
const HeroOfferCard = () => {
  const [offer] = useUpcomingOffers(60, 1);
  const intl = useIntl();
  if (!offer) return null;
  const { title } = offer.attributes;
  const { standardPrice, savingPercent, offerDate } = getOfferDetails(offer);
  const price = offer.attributes.price;
  const days = daysUntil(offer.attributes.publicData.offer_date, todayIsoDate());
  const money = v =>
    intl.formatNumber(v, {
      style: 'currency',
      currency: price?.currency || 'AUD',
      maximumFractionDigits: 0,
    });
  const image = offer.images?.[0];
  return (
    <NamedLink
      name="ListingPage"
      params={{
        id: offer.id.uuid,
        slug: (title || 'venue').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      }}
      className={css.floatCard}
    >
      <span className={css.floatPhoto}>
        {image ? (
          <ResponsiveImage
            rootClassName={css.floatImage}
            alt=""
            image={image}
            variants={Object.keys(image.attributes?.variants || {})}
            sizes="330px"
          />
        ) : null}
        <span className={css.floatWhen}>
          <FormattedMessage id="SectionUpcomingOffers.daysLeft" values={{ days }} />
        </span>
        {savingPercent ? <span className={css.floatSaving}>−{savingPercent}%</span> : null}
      </span>
      <span className={css.floatRow}>
        <span className={css.floatText}>
          <span className={css.floatName}>{title}</span>
          <span className={css.floatMeta}>{offerDate}</span>
        </span>
        <span className={css.floatPrice}>
          {standardPrice ? <s>{money(standardPrice)}</s> : null}
          {price?.amount ? <b>{money(price.amount / 100)}</b> : null}
        </span>
      </span>
      <span className={css.floatButton}>
        <FormattedMessage id="QuickVenueHome.floatEnquire" />
      </span>
    </NamedLink>
  );
};

/** Photo hero with headline and two calls to action. */
export const SectionQuickVenueHero = props => {
  const { sectionId } = props;

  return (
    <section id={sectionId} className={css.heroWrap}>
      <div className={css.hero}>
        <img src={heroGardenCeremony} alt="" className={css.heroImage} loading="eager" />
        <div className={css.heroShade} aria-hidden="true" />
        <div className={css.heroContent}>
          <span className={css.heroPill}>
            <span className={css.heroDot} aria-hidden="true" />
            <FormattedMessage id="QuickVenueHome.heroPill" />
          </span>
          <h1 className={css.heroTitle}>
            <FormattedMessage id="QuickVenueHome.heroTitleLine1" />
            <br />
            <em className={css.heroAccent}>
              <FormattedMessage id="QuickVenueHome.heroTitleLine2" />
            </em>
          </h1>
          <p className={css.heroLead}>
            <FormattedMessage id="QuickVenueHome.heroLead" />
          </p>
          <div className={css.heroActions}>
            <NamedLink name="SearchPage" className={css.heroPrimary}>
              <FormattedMessage id="QuickVenueHome.heroPrimary" />
            </NamedLink>
            <a href="#how-it-works" className={css.heroSecondary}>
              <FormattedMessage id="QuickVenueHome.heroSecondary" />
            </a>
          </div>
          <dl className={css.heroStats}>
            {['saving', 'free', 'click'].map(k => (
              <div key={k}>
                <dt>
                  <FormattedMessage id={`QuickVenueHome.stat.${k}`} />
                </dt>
                <dd>
                  <FormattedMessage id={`QuickVenueHome.stat.${k}Text`} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <HeroOfferCard />
      </div>
    </section>
  );
};

const OCCASION_TILES = [
  { id: 'wedding', category: 'wedding', image: occasionWedding, large: true },
  { id: 'celebration', category: 'celebration', image: occasionCelebration },
  { id: 'corporate', category: 'corporate', image: occasionCorporate },
  { id: 'engagement', keywords: 'engagement', image: heroCourtyard },
  { id: 'dinner', keywords: 'dinner', image: heroCoupleArch },
];

/** "Find a venue for" – large photo tiles linking to search. */
export const SectionQuickVenueOccasions = props => {
  const { sectionId } = props;
  const intl = useIntl();
  const offers = useUpcomingOffers(365, 100);
  const countFor = category =>
    offers.filter(l => l.attributes?.publicData?.categoryLevel1 === category).length;
  return (
    <section id={sectionId} className={css.section}>
      <h2 className={css.sectionTitle}>
        <FormattedMessage id="QuickVenueHome.occasionsTitle" />
      </h2>
      <p className={css.sectionSubtitle}>
        <FormattedMessage id="QuickVenueHome.occasionsSubtitle" />
      </p>
      <ul className={css.tiles}>
        {OCCASION_TILES.map(t => {
          const search = t.category
            ? `?pub_categoryLevel1=${t.category}`
            : `?keywords=${t.keywords}`;
          const count = t.category ? countFor(t.category) : 0;
          return (
            <li key={t.id} className={t.large ? css.tileLarge : css.tileItem}>
              <NamedLink name="SearchPage" to={{ search }} className={css.tile}>
                {count > 0 ? (
                  <span className={css.tileCount}>
                    <FormattedMessage id="QuickVenueHome.tileCount" values={{ count }} />
                  </span>
                ) : null}
                <img
                  src={t.image}
                  alt={intl.formatMessage({ id: `QuickVenueHome.tile.${t.id}` })}
                  className={css.tileImage}
                  loading="lazy"
                />
                <span className={css.tileText}>
                  <span className={css.tileName}>
                    <FormattedMessage id={`QuickVenueHome.tile.${t.id}`} />
                  </span>
                  {t.large ? (
                    <span className={css.tileSub}>
                      <FormattedMessage id="QuickVenueHome.tileWeddingSub" />
                    </span>
                  ) : null}
                </span>
              </NamedLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const STEP_ICONS = [
  'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  'M5 12l4 4 10-10',
];

const TRUST = [
  { id: 'real', icon: 'M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z' },
  { id: 'replies', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2' },
  {
    id: 'free',
    icon:
      'M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  },
  { id: 'compare', icon: 'M4 7h16M4 12h16M4 17h10' },
];

/** "How QuickVenue works" panel plus a row of reasons to trust it. */
export const SectionQuickVenueHowItWorks = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.section}>
      <div className={css.howPanel}>
        <h2 className={css.howTitle}>
          <FormattedMessage id="QuickVenueHome.howTitle" />
        </h2>
        <p className={css.howLead}>
          <FormattedMessage id="QuickVenueHome.howLead" />
        </p>
        <ol className={css.steps}>
          {STEP_ICONS.map((icon, i) => (
            <li key={icon} className={css.step}>
              <span className={css.stepIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d={icon} />
                </svg>
              </span>
              <span className={css.stepNumber}>
                <FormattedMessage id="QuickVenueHome.stepLabel" values={{ n: i + 1 }} />
              </span>
              <span className={css.stepTitle}>
                <FormattedMessage id={`QuickVenueHome.step${i + 1}Title`} />
              </span>
              <span className={css.stepText}>
                <FormattedMessage id={`QuickVenueHome.step${i + 1}Text`} />
              </span>
            </li>
          ))}
        </ol>
      </div>
      <ul className={css.trust}>
        {TRUST.map(t => (
          <li key={t.id}>
            <svg className={css.trustIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={t.icon} />
            </svg>
            <span className={css.trustTitle}>
              <FormattedMessage id={`QuickVenueHome.trust.${t.id}Title`} />
            </span>
            <span className={css.trustText}>
              <FormattedMessage id={`QuickVenueHome.trust.${t.id}Text`} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** Dark band inviting venue owners, with an example of an enquiry they would receive. */
export const SectionQuickVenueVenueOwners = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.section}>
      <div className={css.owners}>
        <div className={css.ownersText}>
          <span className={css.ownersEyebrow}>
            <FormattedMessage id="QuickVenueHome.ownersEyebrow" />
          </span>
          <h2 className={css.ownersTitle}>
            <FormattedMessage id="QuickVenueHome.ownersTitle" />
          </h2>
          <p className={css.ownersLead}>
            <FormattedMessage id="QuickVenueHome.ownersLead" />
          </p>
          <ul className={css.ownersList}>
            {[1, 2, 3].map(n => (
              <li key={n}>
                <span className={css.ownersTick} aria-hidden="true">
                  ✓
                </span>
                <FormattedMessage id={`QuickVenueHome.ownersPoint${n}`} />
              </li>
            ))}
          </ul>
          <div className={css.ownersActions}>
            <NamedLink name="NewListingPage" className={css.ownersPrimary}>
              <FormattedMessage id="QuickVenueHome.ownersPrimary" />
            </NamedLink>
            <NamedLink name="VenueDashboardPage" className={css.ownersSecondary}>
              <FormattedMessage id="QuickVenueHome.ownersSecondary" />
            </NamedLink>
          </div>
        </div>
        <div className={css.ownersMedia}>
          <img src={occasionCorporate} alt="" className={css.ownersImage} loading="lazy" />
          <div className={css.ownersDash} aria-hidden="true">
            <span className={css.ownersCardLabel}>
              <FormattedMessage id="QuickVenueHome.ownersDashLabel" />
            </span>
            <span className={css.ownersDashRow}>
              <b>14</b>
              <span>
                <FormattedMessage id="QuickVenueHome.ownersDashUnit" />
              </span>
            </span>
            <span className={css.ownersBars}>
              {[30, 45, 35, 60, 90, 55].map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} className={i === 4 ? css.barOn : null} />
              ))}
            </span>
          </div>
          <div className={css.ownersCard} aria-hidden="true">
            <span className={css.ownersCardLabel}>
              <FormattedMessage id="QuickVenueHome.ownersCardLabel" />
            </span>
            <span className={css.ownersCardTitle}>
              <FormattedMessage id="QuickVenueHome.ownersCardTitle" />
            </span>
            <span className={css.ownersCardText}>
              <FormattedMessage id="QuickVenueHome.ownersCardText" />
            </span>
            <span className={css.ownersCardActions}>
              <span className={css.ownersCardReply}>
                <FormattedMessage id="QuickVenueHome.ownersCardReply" />
              </span>
              <span className={css.ownersCardOffer}>
                <FormattedMessage id="QuickVenueHome.ownersCardOffer" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export const quickVenueSectionComponents = {
  quickvenueSearch: { component: SectionQuickVenueSearch },
  quickvenueCategories: { component: SectionQuickVenueCategories },
  quickvenueHero: { component: SectionQuickVenueHero },
  quickvenueUpcomingOffers: { component: SectionUpcomingOffers },
  quickvenueOffersGrid: { component: SectionOffersGrid },
  quickvenueOccasions: { component: SectionQuickVenueOccasions },
  quickvenueHowItWorks: { component: SectionQuickVenueHowItWorks },
  quickvenueVenueOwners: { component: SectionQuickVenueVenueOwners },
};

/**
 * Takes the landing page data from Console and returns it with the QuickVenue home page
 * sections. Console supplies the page's SEO data; its sections are replaced so the page
 * matches the QuickVenue design. Returns the data untouched if it has no sections (the
 * fallback page is used then).
 */
export const withQuickVenueSections = pageData => {
  if (!Array.isArray(pageData?.sections)) {
    return pageData;
  }
  return {
    ...pageData,
    sections: [
      { sectionType: 'quickvenueSearch', sectionId: 'search' },
      { sectionType: 'quickvenueCategories', sectionId: 'categories' },
      { sectionType: 'quickvenueHero', sectionId: 'hero' },
      { sectionType: 'quickvenueUpcomingOffers', sectionId: 'upcoming-offers' },
      { sectionType: 'quickvenueOffersGrid', sectionId: 'date-offers' },
      { sectionType: 'quickvenueOccasions', sectionId: 'occasions' },
      { sectionType: 'quickvenueHowItWorks', sectionId: 'how-it-works' },
      { sectionType: 'quickvenueVenueOwners', sectionId: 'for-venues' },
    ],
  };
};
