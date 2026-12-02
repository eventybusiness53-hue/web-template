import React from 'react';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import quickVenue from '../../config/configQuickVenue';
import { ExternalLink, NamedLink } from '../../components';
import { SocialMediaLink } from '../PageBuilder/Primitives/Link/SocialMediaLink';

import logoImage from '../../assets/quickvenue-logo-desktop.png';

import css from './QuickVenueFooter.module.css';

const GUEST_LINKS = [
  { id: 'offers', name: 'SearchPage', search: '?pub_standard_price=1,100000000' },
  { id: 'weddings', name: 'SearchPage', search: '?pub_categoryLevel1=wedding' },
  { id: 'celebrations', name: 'SearchPage', search: '?pub_categoryLevel1=celebration' },
  { id: 'work', name: 'SearchPage', search: '?pub_categoryLevel1=corporate' },
  { id: 'saved', name: 'SavedListingsPage' },
  { id: 'enquiries', name: 'InboxPage', params: { tab: 'orders' } },
];

const AREAS = ['Sydney CBD', 'Inner West', 'Eastern Suburbs', 'Northern Beaches', 'Parramatta'];

const VENUE_LINKS = [
  { id: 'list', name: 'NewListingPage' },
  { id: 'dashboard', name: 'VenueDashboardPage' },
  { id: 'calendar', name: 'VenueCalendarPage' },
  { id: 'insights', name: 'VenueInsightsPage' },
];

/**
 * Site footer: brand and newsletter, guest links, popular areas, venue links, help and legal.
 * Business details come from src/config/configQuickVenue.js; social links from Console.
 *
 * @param {Object} props
 * @param {Array<Object>} [props.socialMediaLinks] Console footer social links
 */
const QuickVenueFooter = props => {
  const { socialMediaLinks = [] } = props;
  const intl = useIntl();
  const { businessName, abn, contactEmail, newsletterUrl, newsletterEmailField } = quickVenue;
  const year = new Date().getFullYear();
  const socials = socialMediaLinks.filter(s => s?.link?.platform && s?.link?.url);

  return (
    <footer className={css.root}>
      <div className={css.inner}>
        <div className={css.columns}>
          <div className={css.brand}>
            <NamedLink name="LandingPage" className={css.logoLink}>
              <img src={logoImage} alt="QuickVenue" className={css.logo} />
            </NamedLink>
            <p className={css.tagline}>
              <FormattedMessage id="QuickVenueFooter.tagline" />
            </p>

            {newsletterUrl ? (
              <form
                className={css.newsletter}
                action={newsletterUrl}
                method="post"
                target="_blank"
                rel="noopener noreferrer"
              >
                <label htmlFor="footer-newsletter" className={css.newsletterLabel}>
                  <FormattedMessage id="QuickVenueFooter.newsletterLabel" />
                </label>
                <div className={css.newsletterRow}>
                  <input
                    id="footer-newsletter"
                    type="email"
                    name={newsletterEmailField || 'EMAIL'}
                    required
                    autoComplete="email"
                    className={css.newsletterInput}
                    placeholder={intl.formatMessage({
                      id: 'QuickVenueFooter.newsletterPlaceholder',
                    })}
                  />
                  <button type="submit" className={css.newsletterButton}>
                    <FormattedMessage id="QuickVenueFooter.newsletterButton" />
                  </button>
                </div>
              </form>
            ) : null}

            {socials.length > 0 ? (
              <ul className={css.socials}>
                {socials.map(s => (
                  <li key={s.link.platform}>
                    <SocialMediaLink
                      className={css.social}
                      platform={s.link.platform}
                      href={s.link.url}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav className={css.column} aria-labelledby="footer-guests">
            <h2 id="footer-guests" className={css.heading}>
              <FormattedMessage id="QuickVenueFooter.guestsTitle" />
            </h2>
            <ul className={css.list}>
              {GUEST_LINKS.map(l => (
                <li key={l.id}>
                  <NamedLink
                    name={l.name}
                    params={l.params}
                    to={l.search ? { search: l.search } : undefined}
                    className={css.link}
                  >
                    <FormattedMessage id={`QuickVenueFooter.guest.${l.id}`} />
                  </NamedLink>
                </li>
              ))}
              <li>
                <NamedLink name="LandingPage" to={{ hash: '#how-it-works' }} className={css.link}>
                  <FormattedMessage id="QuickVenueFooter.howItWorks" />
                </NamedLink>
              </li>
            </ul>
          </nav>

          <nav className={css.column} aria-labelledby="footer-areas">
            <h2 id="footer-areas" className={css.heading}>
              <FormattedMessage id="QuickVenueFooter.areasTitle" />
            </h2>
            <ul className={css.list}>
              {AREAS.map(area => (
                <li key={area}>
                  <NamedLink
                    name="SearchPage"
                    to={{ search: `?keywords=${encodeURIComponent(area)}` }}
                    className={css.link}
                  >
                    {area}
                  </NamedLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={css.column} aria-labelledby="footer-venues">
            <h2 id="footer-venues" className={css.heading}>
              <FormattedMessage id="QuickVenueFooter.venuesTitle" />
            </h2>
            <ul className={css.list}>
              {VENUE_LINKS.map(l => (
                <li key={l.id}>
                  <NamedLink name={l.name} className={css.link}>
                    <FormattedMessage id={`QuickVenueFooter.venue.${l.id}`} />
                  </NamedLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={css.column} aria-labelledby="footer-help">
            <h2 id="footer-help" className={css.heading}>
              <FormattedMessage id="QuickVenueFooter.helpTitle" />
            </h2>
            <ul className={css.list}>
              <li>
                <NamedLink name="LandingPage" to={{ hash: '#how-it-works' }} className={css.link}>
                  <FormattedMessage id="QuickVenueFooter.help.faq" />
                </NamedLink>
              </li>
              {contactEmail ? (
                <li>
                  <ExternalLink href={`mailto:${contactEmail}`} className={css.link}>
                    <FormattedMessage id="QuickVenueFooter.help.contact" />
                  </ExternalLink>
                </li>
              ) : null}
              <li>
                <NamedLink name="TermsOfServicePage" className={css.link}>
                  <FormattedMessage id="QuickVenueFooter.help.terms" />
                </NamedLink>
              </li>
              <li>
                <NamedLink name="PrivacyPolicyPage" className={css.link}>
                  <FormattedMessage id="QuickVenueFooter.help.privacy" />
                </NamedLink>
              </li>
            </ul>
          </nav>
        </div>

        {quickVenue.acknowledgementOfCountry ? (
          <p className={css.acknowledgement}>{quickVenue.acknowledgementOfCountry}</p>
        ) : null}

        <div className={css.bottom}>
          <p className={css.legal}>
            <span>
              © {year} {businessName || 'QuickVenue'}
            </span>
            {abn ? (
              <span>
                <FormattedMessage id="QuickVenueFooter.abn" values={{ abn }} />
              </span>
            ) : null}
            <NamedLink name="TermsOfServicePage" className={css.legalLink}>
              <FormattedMessage id="QuickVenueFooter.help.terms" />
            </NamedLink>
            <NamedLink name="PrivacyPolicyPage" className={css.legalLink}>
              <FormattedMessage id="QuickVenueFooter.help.privacy" />
            </NamedLink>
          </p>
          <p className={css.locale}>
            <FormattedMessage id="QuickVenueFooter.locale" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default QuickVenueFooter;
