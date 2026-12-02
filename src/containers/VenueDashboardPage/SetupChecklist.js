import React from 'react';
import classNames from 'classnames';

import { FormattedMessage } from '../../util/reactIntl';
import { NamedLink } from '../../components';

import css from './SetupChecklist.module.css';

/**
 * "Get your venue ready": the setup steps with a progress bar. Hidden once all are done.
 *
 * @param {Object} props
 * @param {Array<{key: string, done: boolean, link: Object}>} props.items
 */
const SetupChecklist = ({ items }) => {
  const doneCount = items.filter(i => i.done).length;
  if (items.length === 0 || doneCount === items.length) {
    return null;
  }
  const percent = Math.round((doneCount / items.length) * 100);
  const nextKey = items.find(i => !i.done)?.key;

  return (
    <section className={css.root} aria-labelledby="setup-checklist">
      <div className={css.header}>
        <div>
          <h2 id="setup-checklist" className={css.title}>
            <FormattedMessage id="SetupChecklist.title" />
          </h2>
          <p className={css.lead}>
            <FormattedMessage
              id="SetupChecklist.progress"
              values={{ done: doneCount, total: items.length }}
            />
          </p>
        </div>
        <span className={css.percent}>{percent}%</span>
      </div>
      <div
        className={css.bar}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={doneCount}
      >
        <span className={css.barFill} style={{ width: `${percent}%` }} />
      </div>
      <ol className={css.list}>
        {items.map(item => (
          <li
            key={item.key}
            className={classNames(css.item, {
              [css.done]: item.done,
              [css.next]: item.key === nextKey,
            })}
          >
            <span className={css.mark} aria-hidden="true">
              {item.done ? (
                <svg viewBox="0 0 12 12">
                  <path d="M2 6.5l2.5 2.5L10 3.5" />
                </svg>
              ) : null}
            </span>
            <span className={css.text}>
              <span className={css.itemTitle}>
                <FormattedMessage id={`SetupChecklist.${item.key}.title`} />
              </span>
              <span className={css.itemHelp}>
                <FormattedMessage id={`SetupChecklist.${item.key}.help`} />
              </span>
            </span>
            {item.done ? (
              <span className={css.doneLabel}>
                <FormattedMessage id="SetupChecklist.doneLabel" />
              </span>
            ) : (
              <NamedLink name={item.link.name} params={item.link.params} className={css.action}>
                <FormattedMessage id={`SetupChecklist.${item.key}.action`} />
              </NamedLink>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};

export default SetupChecklist;
