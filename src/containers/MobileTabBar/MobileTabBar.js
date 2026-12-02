import React from 'react';
import { useSelector } from 'react-redux';
import classNames from 'classnames';

import { FormattedMessage } from '../../util/reactIntl';
import { NamedLink } from '../../components';

import css from './MobileTabBar.module.css';

const TABS = [
  { key: 'explore', name: 'SearchPage', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5' },
  {
    key: 'saved',
    name: 'SavedListingsPage',
    icon: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  },
  {
    key: 'enquiries',
    name: 'InboxPage',
    params: { tab: 'orders' },
    icon: 'M4 5h16v11H8l-4 4z',
  },
  {
    key: 'profile',
    name: 'ProfileSettingsPage',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  },
];

/**
 * App-style tab bar fixed to the bottom of the screen on phones. Logged-out visitors get
 * "Log in" in place of the account tabs.
 *
 * @param {Object} props
 * @param {'explore'|'saved'|'enquiries'|'profile'} [props.active]
 */
const MobileTabBar = props => {
  const { active } = props;
  const isAuthenticated = useSelector(state => !!state.auth?.isAuthenticated);
  const tabs = isAuthenticated
    ? TABS
    : [
        TABS[0],
        TABS[1],
        {
          key: 'login',
          name: 'LoginPage',
          icon: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
        },
      ];

  return (
    <>
      <div className={css.spacer} aria-hidden="true" />
      <nav className={css.root}>
        {tabs.map(t => (
          <NamedLink
            key={t.key}
            name={t.name}
            params={t.params}
            className={classNames(css.tab, { [css.active]: active === t.key })}
            ariaCurrent={active === t.key ? 'page' : undefined}
          >
            <svg className={css.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={t.icon} />
            </svg>
            <FormattedMessage id={`MobileTabBar.${t.key}`} />
          </NamedLink>
        ))}
      </nav>
    </>
  );
};

export default MobileTabBar;
