import React from 'react';
import '@testing-library/jest-dom';

import { types as sdkTypes } from '../../util/sdkLoader';
import { createOwnListing } from '../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';
import { localTodayIso } from './VenueCalendarPage.helpers';

import { VenueCalendarPageComponent } from './VenueCalendarPage';

const { screen, userEvent } = testingLibrary;
const { Money } = sdkTypes;

// The offer is dated today, so it is always in the visible month and never in the past
const todayIso = localTodayIso();
const todayDay = String(Number(todayIso.slice(8)));

const props = listings => ({
  listings,
  fetchInProgress: false,
  fetchError: null,
  togglingListingId: null,
  toggleError: null,
  createInProgress: false,
  createError: null,
  scrollingDisabled: false,
  onToggleOffer: jest.fn(),
  onCreateOfferDraft: jest.fn(() => Promise.resolve(null)),
});

describe('VenueCalendarPage', () => {
  it('shows a live offer on its date and the create form for upcoming dates', async () => {
    const offer = createOwnListing('offer-1', {
      title: 'The Glasshouse',
      state: 'published',
      price: new Money(9800, 'USD'),
      publicData: { offer_date: todayIso, standard_price: 140 },
    });
    render(<VenueCalendarPageComponent {...props([offer])} />);

    expect(screen.getByText('VenueCalendarPage.panelHintTitle')).toBeInTheDocument();

    const day = screen.getByRole('button', {
      name: new RegExp(`\\b${todayDay}\\b.*offers`, 'i'),
      pressed: false,
    });
    await userEvent.click(day);

    // Once in the offer list, once as the listing to copy details from
    expect(screen.getAllByText('The Glasshouse')).toHaveLength(2);
    expect(screen.getByText('VenueCalendarPage.createOffer')).toBeInTheDocument();
    expect(screen.getByText('VenueCalendarPage.status.live')).toBeInTheDocument();
    expect(screen.getByText('VenueCalendarPage.pause')).toBeInTheDocument();
  });

  it('lists listings that have no offer date', () => {
    const undated = createOwnListing('plain-1', {
      title: 'Garden Room profile',
      state: 'published',
      publicData: {},
    });
    render(<VenueCalendarPageComponent {...props([undated])} />);
    expect(screen.getByText('VenueCalendarPage.undatedTitle')).toBeInTheDocument();
    expect(screen.getByText('Garden Room profile')).toBeInTheDocument();
  });

  it('opens on a date linked with ?date=', () => {
    const offer = createOwnListing('offer-2', {
      title: 'Studio Thirty',
      state: 'closed',
      price: new Money(5000, 'USD'),
      publicData: { offer_date: '2031-07-04' },
    });
    render(<VenueCalendarPageComponent {...props([offer])} />, {
      initialEntries: ['/venue/calendar?date=2031-07-04'],
    });
    expect(screen.getByText('July 2031')).toBeInTheDocument();
    expect(screen.getByText('VenueCalendarPage.status.paused')).toBeInTheDocument();
    expect(screen.getByText('VenueCalendarPage.reopen')).toBeInTheDocument();
  });
});
