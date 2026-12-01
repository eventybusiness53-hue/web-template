import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../util/testHelpers';

import OffersOnlyToggle from './OffersOnlyToggle';

const { screen, userEvent } = testingLibrary;

const searchableField = {
  key: 'standard_price',
  scope: 'public',
  schemaType: 'long',
  filterConfig: { indexForSearch: true },
};

describe('OffersOnlyToggle', () => {
  it('is hidden when standard_price is not a search filter', () => {
    const { container } = render(
      <OffersOnlyToggle listingFields={[]} urlQueryParams={{}} onChange={jest.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('turns the offers filter on and off', async () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <OffersOnlyToggle listingFields={[searchableField]} urlQueryParams={{}} onChange={onChange} />
    );
    const button = screen.getByRole('button', { pressed: false });
    await userEvent.click(button);
    expect(onChange).toHaveBeenCalledWith({ pub_standard_price: '1,100000000' });

    rerender(
      <OffersOnlyToggle
        listingFields={[searchableField]}
        urlQueryParams={{ pub_standard_price: '1,100000000' }}
        onChange={onChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { pressed: true }));
    expect(onChange).toHaveBeenLastCalledWith({ pub_standard_price: null });
  });
});
