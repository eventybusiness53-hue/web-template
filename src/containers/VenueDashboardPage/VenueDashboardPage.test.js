import React from 'react';
import '@testing-library/jest-dom';

import { types as sdkTypes } from '../../util/sdkLoader';
import { createCurrentUser, createOwnListing } from '../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';
import { localTodayIso } from '../VenueCalendarPage/VenueCalendarPage.helpers';

import { VenueDashboardPageComponent } from './VenueDashboardPage';

const { screen } = testingLibrary;
const { Money } = sdkTypes;

const baseProps = {
  currentUser: createCurrentUser('venue-user'),
  transactions: [],
  fetchInProgress: false,
  listingsError: null,
  enquiriesError: null,
  scrollingDisabled: false,
  closeInProgress: false,
  closeError: null,
  onClosePastOffers: jest.fn(),
};

describe('VenueDashboardPage', () => {
  it('shows an upcoming live offer and quiet dates', () => {
    const offer = createOwnListing('offer-1', {
      title: 'Harbour & Oak',
      state: 'published',
      price: new Money(9800, 'USD'),
      publicData: { offer_date: localTodayIso(), standard_price: 140 },
    });
    render(<VenueDashboardPageComponent {...baseProps} listings={[offer]} />);

    expect(screen.getByText('Harbour & Oak')).toBeInTheDocument();
    expect(screen.getByText('VenueDashboardPage.noneWaiting')).toBeInTheDocument();
    expect(screen.getByText('VenueDashboardPage.publishOffers')).toBeInTheDocument();
  });

  it('invites a venue with no listings to create one', () => {
    render(<VenueDashboardPageComponent {...baseProps} listings={[]} />);
    expect(screen.getByText('VenueDashboardPage.createFirstListing')).toBeInTheDocument();
    expect(screen.getByText('VenueDashboardPage.noLiveOffers')).toBeInTheDocument();
  });

  it('shows load errors without hiding the rest of the page', () => {
    render(
      <VenueDashboardPageComponent
        {...baseProps}
        listings={[]}
        enquiriesError={{ type: 'error', name: 'Error' }}
      />
    );
    expect(screen.getByText('VenueDashboardPage.enquiriesError')).toBeInTheDocument();
    expect(screen.getByText('VenueDashboardPage.liveOffersTitle')).toBeInTheDocument();
  });

  it('offers to close published offers whose date has passed', async () => {
    const past = createOwnListing('past-1', {
      title: 'Old offer',
      state: 'published',
      price: new Money(9800, 'USD'),
      publicData: { offer_date: '2001-01-05' },
    });
    const onClosePastOffers = jest.fn();
    render(
      <VenueDashboardPageComponent
        {...baseProps}
        listings={[past]}
        onClosePastOffers={onClosePastOffers}
      />
    );
    await testingLibrary.userEvent.click(
      screen.getByRole('button', { name: 'VenueDashboardPage.closePastOffers' })
    );
    expect(onClosePastOffers).toHaveBeenCalledWith([past.id]);
  });
});
