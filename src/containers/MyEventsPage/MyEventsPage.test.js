import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';
import { createListing, createUser } from '../../util/testData';
import { types as sdkTypes } from '../../util/sdkLoader';

import { MyEventsPageComponent, toEvent } from './MyEventsPage';

const { screen } = testingLibrary;
const { Money, UUID } = sdkTypes;

const tx = (id, lastTransition, offerDate) => ({
  id: new UUID(id),
  type: 'transaction',
  attributes: {
    processName: 'default-inquiry',
    lastTransition,
    transitions: [],
  },
  listing: createListing(`l-${id}`, {
    title: `Venue ${id}`,
    price: new Money(780000, 'AUD'),
    publicData: { offer_date: offerDate, standard_price: 12000 },
  }),
  provider: createUser(`p-${id}`),
});

describe('MyEventsPage', () => {
  it('turns a transaction into an event with status and saving', () => {
    const event = toEvent(tx('a', 'transition/inquire-without-payment', '2099-02-13'));
    expect(event.status).toEqual('enquiry');
    expect(event.saving).toEqual(4200);
    expect(event.offerDate).toEqual('2099-02-13');
  });

  it('lists upcoming and past events', () => {
    render(
      <MyEventsPageComponent
        transactions={[
          tx('a', 'transition/inquire-without-payment', '2099-02-13'),
          tx('b', 'transition/inquire-without-payment', '2001-01-01'),
        ]}
        fetchInProgress={false}
        fetchError={null}
        scrollingDisabled={false}
      />
    );
    expect(screen.getByText('MyEventsPage.upcoming')).toBeInTheDocument();
    expect(screen.getByText('MyEventsPage.past')).toBeInTheDocument();
    expect(screen.getByText('Venue a').closest('a')).toHaveAttribute('href', '/order/a');
  });

  it('shows an empty state', () => {
    render(
      <MyEventsPageComponent
        transactions={[]}
        fetchInProgress={false}
        fetchError={null}
        scrollingDisabled={false}
      />
    );
    expect(screen.getByText('MyEventsPage.emptyTitle')).toBeInTheDocument();
  });
});
