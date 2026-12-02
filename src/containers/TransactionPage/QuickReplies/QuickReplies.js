import React from 'react';

import { FormattedMessage, useIntl } from '../../../util/reactIntl';
import { quickReplyLabel } from '../../../util/quickReplies';

import css from './QuickReplies.module.css';

const DEFAULT_REPLY_KEYS = ['available', 'booked', 'visit', 'details'];

/**
 * Quick replies above the message box: ready-made answers plus the venue's own saved ones.
 * Picking one puts its text in the message box to edit before sending.
 *
 * @param {Object} props
 * @param {Array<{id: string, text: string}>} props.saved the venue's own replies
 * @param {Function} props.onPick receives the reply text
 * @param {string} [props.currentText] the message being written, offered for saving
 * @param {Function} [props.onSave] saves currentText as a quick reply
 * @param {Function} [props.onRemove] receives a saved reply's id
 * @param {boolean} [props.saving]
 */
const QuickReplies = props => {
  const { saved = [], onPick, currentText, onSave, onRemove, saving } = props;
  const intl = useIntl();
  const defaults = DEFAULT_REPLY_KEYS.map(key => ({
    key,
    text: intl.formatMessage({ id: `QuickReplies.default.${key}` }),
    label: intl.formatMessage({ id: `QuickReplies.default.${key}Label` }),
  }));
  const canSave =
    !!onSave &&
    !!currentText?.trim() &&
    !saved.some(r => r.text === currentText.trim()) &&
    !defaults.some(d => d.text === currentText.trim());

  return (
    <div className={css.root}>
      <div className={css.header}>
        <span className={css.title}>
          <FormattedMessage id="QuickReplies.title" />
        </span>
        {canSave ? (
          <button
            type="button"
            className={css.saveButton}
            onClick={() => onSave(currentText)}
            disabled={saving}
          >
            <FormattedMessage id="QuickReplies.saveCurrent" />
          </button>
        ) : null}
      </div>
      <ul className={css.chips}>
        {saved.map(r => (
          <li key={r.id} className={css.savedChip}>
            <button
              type="button"
              className={css.chip}
              onClick={() => onPick(r.text)}
              title={r.text}
            >
              {quickReplyLabel(r.text)}
            </button>
            {onRemove ? (
              <button
                type="button"
                className={css.remove}
                onClick={() => onRemove(r.id)}
                aria-label={intl.formatMessage(
                  { id: 'QuickReplies.remove' },
                  { label: quickReplyLabel(r.text) }
                )}
              >
                ×
              </button>
            ) : null}
          </li>
        ))}
        {defaults.map(d => (
          <li key={d.key}>
            <button
              type="button"
              className={css.chip}
              onClick={() => onPick(d.text)}
              title={d.text}
            >
              {d.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default QuickReplies;
