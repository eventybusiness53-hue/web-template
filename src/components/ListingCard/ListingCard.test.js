import React from 'react';
import '@testing-library/jest-dom';

import { getHostedConfiguration, renderWithProviders as render } from '../../util/testHelpers';
import { createUser, createListing, fakeIntl } from '../../util/testData';

import { ListingCard } from './ListingCard';

const getConfig = () => {
  const hostedConfig = getHostedConfiguration();
  return {
    ...hostedConfig,
    listingTypes: {
      listingTypes: [
        {
          id: 'free-inquiry',
          label: 'Free inquiry',
          transactionProcess: {
            name: 'default-inquiry',
            alias: 'default-inquiry/release-1',
          },
          unitType: 'inquiry',
          defaultListingFields: {
            price: false,
          },
        },
      ],
    },
  };
};

describe('ListingCard', () => {
  it('matches snapshot', () => {
    // This is quite small component what comes to rendered HTML
    // For now, we rely on snapshot-testing.
    const listing = createListing('listing1', {}, { author: createUser('user1') });
    const tree = render(<ListingCard listing={listing} intl={fakeIntl} />);
    expect(tree.asFragment().firstChild).toMatchSnapshot();
  });

  it('matches snapshot without price', () => {
    const config = getConfig();
    const listing = createListing(
      'listing1',
      { publicData: { listingType: 'free-inquiry' } },
      { author: createUser('user1') }
    );
    const tree = render(<ListingCard listing={listing} intl={fakeIntl} />, { config });
    expect(tree.asFragment().firstChild).toMatchSnapshot();
  });
});

describe('getOfferDetails (QuickVenue date offers)', () => {
  const { getOfferDetails } = require('./ListingCard');
  const { types: sdkTypes } = require('../../util/sdkLoader');
  const make = (amount, publicData) => ({
    attributes: { price: new sdkTypes.Money(amount, 'AUD'), publicData },
  });

  it('computes the saving when the standard price is higher', () => {
    expect(getOfferDetails(make(9800, { offer_date: 'Sun 22 Feb', standard_price: 140 }))).toEqual({
      offerDate: 'Sun 22 Feb',
      standardPrice: 140,
      savingPercent: 30,
    });
  });

  it('shows no saving when there is no standard price or it is not higher', () => {
    expect(getOfferDetails(make(9800, {})).savingPercent).toBeNull();
    expect(getOfferDetails(make(9800, { standard_price: 90 })).standardPrice).toBeNull();
  });
});
