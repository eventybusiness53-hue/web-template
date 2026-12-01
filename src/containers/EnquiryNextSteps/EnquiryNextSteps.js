import React from 'react';
import classNames from 'classnames';

import { FormattedMessage } from '../../util/reactIntl';
import { getReplyTime, replyTimeBucket } from '../../util/replyTime';

import css from './EnquiryNextSteps.module.css';

/**
 * Index of the current step: 1 while waiting for the venue, 2 once it has replied.
 *
 * @param {Array<Object>} messages transaction messages (with sender)
 * @param {string} providerId
 * @returns {1|2}
 */
export const currentStep = (messages, providerId) =>
  (messages || []).some(m => m?.sender?.id?.uuid && m.sender.id.uuid === providerId) ? 2 : 1;

/**
 * "What happens next" for a guest who has sent an enquiry: sent → venue replies →
 * agree the details. Uses the venue's measured reply time when there is one.
 *
 * @param {Object} props
 * @param {Object} props.provider the venue owner (user entity)
 * @param {Array<Object>} props.messages
 * @param {string} [props.className]
 */
const EnquiryNextSteps = props => {
  const { provider, messages, className } = props;
  const providerId = provider?.id?.uuid;
  const step = currentStep(messages, providerId);
  const replyTime = getReplyTime(provider);
  const bucket = replyTime ? replyTimeBucket(replyTime.hours) : null;
  const venueName = provider?.attributes?.profile?.displayName || '';

  const steps = [
    {
      key: 'sent',
      title: <FormattedMessage id="EnquiryNextSteps.sentTitle" />,
      text: <FormattedMessage id="EnquiryNextSteps.sentText" values={{ venueName }} />,
    },
    {
      key: 'reply',
      title: <FormattedMessage id="EnquiryNextSteps.replyTitle" values={{ venueName }} />,
      text: bucket ? (
        <FormattedMessage id="EnquiryNextSteps.replyTextMeasured" values={{ bucket }} />
      ) : (
        <FormattedMessage id="EnquiryNextSteps.replyText" />
      ),
    },
    {
      key: 'agree',
      title: <FormattedMessage id="EnquiryNextSteps.agreeTitle" />,
      text: <FormattedMessage id="EnquiryNextSteps.agreeText" />,
    },
  ];

  return (
    <section className={classNames(css.root, className)} aria-labelledby="enquiry-next-steps">
      <h2 id="enquiry-next-steps" className={css.heading}>
        <FormattedMessage id="EnquiryNextSteps.heading" />
      </h2>
      <ol className={css.steps}>
        {steps.map((s, i) => {
          const state = i < step ? 'done' : i === step ? 'current' : 'upcoming';
          return (
            <li
              key={s.key}
              className={classNames(css.step, css[state])}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className={css.marker} aria-hidden="true">
                {state === 'done' ? (
                  <svg width="12" height="12" viewBox="0 0 12 12">
                    <path
                      d="M2 6.5l2.5 2.5L10 3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={css.body}>
                <span className={css.title}>{s.title}</span>
                <span className={css.text}>{s.text}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default EnquiryNextSteps;
