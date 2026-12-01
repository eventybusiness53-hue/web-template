import React from 'react';
import '@testing-library/jest-dom';

import { types as sdkTypes } from '../../util/sdkLoader';
import { createListing } from '../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import { SavedListingsPageComponent } from './SavedListingsPage';

const { screen } = testingLibrary;
const { Money } = sdkTypes;

const props = listings => ({
  listings,
  savedCount: listings.length,
  fetchInProgress: false,
  fetchError: null,
  scrollingDisabled: false,
});

describe('SavedListingsPage', () => {
  it('shows an empty state with a way to browse', () => {
    render(<SavedListingsPageComponent {...props([])} />);
    expect(screen.getByText('SavedListingsPage.emptyTitle')).toBeInTheDocument();
    expect(screen.getByText('SavedListingsPage.browse')).toBeInTheDocument();
  });

  it('lists saved venues with a save button, and counts ones no longer available', () => {
    const listing = createListing('saved-1', {
      title: 'Garden Room',
      price: new Money(9800, 'USD'),
      publicData: {},
    });
    render(<SavedListingsPageComponent {...props([listing])} savedCount={3} />);
    expect(screen.getByText('Garden Room')).toBeInTheDocument();
    // Logged out in tests: the heart is a link to log in
    expect(screen.getByRole('link', { name: 'SaveListingButton.save' })).toBeInTheDocument();
    expect(screen.getByText('SavedListingsPage.unavailable')).toBeInTheDocument();
  });
});

describe('CompareTable bestIndex', () => {
  const { bestIndex } = require('./CompareTable');
  it('finds a single best value', () => {
    expect(bestIndex([300, 200, null], 'min')).toEqual(1);
    expect(bestIndex([10, 30, 20], 'max')).toEqual(1);
  });
  it('has no best for ties or too few values', () => {
    expect(bestIndex([200, 200], 'min')).toBeNull();
    expect(bestIndex([200, null], 'min')).toBeNull();
  });
});
