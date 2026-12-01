import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../util/testHelpers';

import OfferMonthChips, { findOfferMonthField, upcomingMonths } from './OfferMonthChips';

const { screen, userEvent } = testingLibrary;

const field = {
  key: 'offer_month',
  scope: 'public',
  schemaType: 'long',
  filterConfig: { indexForSearch: true },
};

describe('OfferMonthChips', () => {
  it('lists the next months across a year end', () => {
    expect(upcomingMonths(new Date(2026, 10, 15), 3)).toEqual([202611, 202612, 202701]);
  });

  it('needs a searchable offer_month field', () => {
    expect(findOfferMonthField([{ ...field, filterConfig: {} }])).toBeNull();
    const { container } = render(
      <OfferMonthChips listingFields={[]} urlQueryParams={{}} onChange={() => {}} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('selects and clears a month', async () => {
    const onChange = jest.fn();
    render(
      <OfferMonthChips
        listingFields={[field]}
        urlQueryParams={{ pub_offer_month: '202612,202613' }}
        onChange={onChange}
        now={new Date(2026, 10, 15)}
      />
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(7);
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(buttons[3]);
    expect(onChange).toHaveBeenLastCalledWith({ pub_offer_month: '202701,202702' });
    await userEvent.click(buttons[2]);
    expect(onChange).toHaveBeenLastCalledWith({ pub_offer_month: null });
  });
});
