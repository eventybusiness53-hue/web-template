import React from 'react';
import { useLocation } from 'react-router-dom';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { parse } from '../../util/urlHelpers';
import { NamedLink } from '../../components';

import css from './CategoryBar.module.css';

// Occasions use the Console categories; venue styles use keyword search.
export const CATEGORIES = [
  { key: 'all', search: '', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  {
    key: 'wedding',
    search: '?pub_categoryLevel1=wedding',
    icon: 'M8 14a5 5 0 1 0 0 .01M16 14a5 5 0 1 0 0 .01M10 5l2-2 2 2',
  },
  {
    key: 'celebration',
    search: '?pub_categoryLevel1=celebration',
    icon: 'M5 21V12h14v9M3 21h18M12 12V8M12 5.5c1-1 1-2 0-3-1 1-1 2 0 3z',
  },
  {
    key: 'corporate',
    search: '?pub_categoryLevel1=corporate',
    icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  },
  {
    key: 'dryHire',
    search: '?pub_categoryLevel1=dry-hire',
    icon: 'M3 21V9l9-5 9 5v12M7 21v-7h10v7M7 17h10',
  },
  { key: 'rooftop', search: '?keywords=rooftop', icon: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-5h6v5' },
  {
    key: 'waterfront',
    search: '?keywords=waterfront',
    icon:
      'M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19M12 11V3l5 6',
  },
  {
    key: 'garden',
    search: '?keywords=garden',
    icon: 'M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7z',
  },
  {
    key: 'restaurant',
    search: '?keywords=restaurant',
    icon: 'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-1.5 2-2 4-2 6s1 3 2 3v9',
  },
];

/**
 * Which category the current search matches, if any.
 *
 * @param {Object} query parsed URL query
 * @returns {string|null} category key
 */
export const activeCategory = query => {
  const q = query || {};
  if (q.pub_categoryLevel1) {
    const found = CATEGORIES.find(c => c.search === `?pub_categoryLevel1=${q.pub_categoryLevel1}`);
    return found ? found.key : null;
  }
  if (q.keywords) {
    const found = CATEGORIES.find(c => c.search === `?keywords=${q.keywords}`);
    return found ? found.key : null;
  }
  return 'all';
};

/**
 * Row of occasion and venue-style icons linking to search, like a marketplace category bar.
 *
 * @param {Object} props
 * @param {boolean} [props.onSearchPage] highlight the category the current search matches
 * @param {boolean} [props.compact] no page-width padding, e.g. inside a results column
 * @param {string} [props.className]
 */
const CategoryBar = props => {
  const { onSearchPage = false, compact = false, className } = props;
  const intl = useIntl();
  const location = useLocation();
  const active = onSearchPage ? activeCategory(parse(location?.search || '')) : null;

  return (
    <nav
      className={classNames(css.root, { [css.compact]: compact }, className)}
      aria-label={intl.formatMessage({ id: 'CategoryBar.label' })}
    >
      <ul className={css.list}>
        {CATEGORIES.map(c => {
          const isActive = active === c.key;
          return (
            <li key={c.key}>
              <NamedLink
                name="SearchPage"
                to={{ search: c.search }}
                className={classNames(css.item, { [css.active]: isActive })}
                aria-current={isActive ? 'page' : undefined}
              >
                <svg className={css.icon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d={c.icon} />
                </svg>
                <span>
                  <FormattedMessage id={`CategoryBar.${c.key}`} />
                </span>
              </NamedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default CategoryBar;
