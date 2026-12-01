import React from 'react';

import { useIntl } from '../../../../util/reactIntl';
import { parseIsoDate, todayIsoDate } from '../../../../util/offers';
import { FieldTextInput } from '../../../../components';

import css from './FieldOfferDate.module.css';

/**
 * Validate an offer date: empty is allowed unless required; otherwise YYYY-MM-DD and not
 * in the past.
 */
export const validateOfferDate = (messages, isRequired, todayIso) => value => {
  if (!value) {
    return isRequired ? messages.required : undefined;
  }
  if (!parseIsoDate(value)) {
    return messages.format;
  }
  return value < (todayIso || todayIsoDate()) ? messages.past : undefined;
};

/**
 * QuickVenue: the offer_date listing field as a date picker. The browser's date input
 * stores the same YYYY-MM-DD text as before, so nothing changes in the data.
 */
const FieldOfferDate = props => {
  const { name, fieldConfig, formId } = props;
  const intl = useIntl();
  const { isRequired, requiredMessage } = fieldConfig?.saveConfig || {};
  const label = fieldConfig?.saveConfig?.label || fieldConfig?.label;
  const today = todayIsoDate();
  const messages = {
    required:
      requiredMessage ||
      intl.formatMessage({ id: 'EditListingDetailsForm.defaultRequiredMessage' }),
    format: intl.formatMessage({ id: 'FieldOfferDate.format' }),
    past: intl.formatMessage({ id: 'FieldOfferDate.past' }),
  };
  return (
    <FieldTextInput
      className={css.customField}
      id={formId ? `${formId}.${name}` : name}
      name={name}
      type="date"
      min={today}
      label={label}
      validate={validateOfferDate(messages, isRequired, today)}
    />
  );
};

export default FieldOfferDate;
