import React from 'react';
import '@testing-library/jest-dom';

import { createCurrentUser } from '../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import SaveListingButton from './SaveListingButton';

const { screen } = testingLibrary;

const userWithSaved = ids => {
  const user = createCurrentUser('guest-1');
  return {
    ...user,
    attributes: {
      ...user.attributes,
      profile: { ...user.attributes.profile, privateData: { savedListingIds: ids } },
    },
  };
};

describe('SaveListingButton', () => {
  it('asks logged-out visitors to log in', () => {
    render(<SaveListingButton listingId="l1" listingTitle="Garden Room" />);
    expect(screen.getByRole('link', { name: 'SaveListingButton.save' })).toBeInTheDocument();
  });

  it('shows the saved state for a saved venue', () => {
    render(<SaveListingButton listingId="l1" listingTitle="Garden Room" />, {
      initialState: { user: { currentUser: userWithSaved(['l1']) } },
    });
    expect(screen.getByRole('button', { pressed: true })).toBeInTheDocument();
  });

  it('shows the unsaved state otherwise', () => {
    render(<SaveListingButton listingId="l2" listingTitle="Hall" />, {
      initialState: { user: { currentUser: userWithSaved(['l1']) } },
    });
    expect(screen.getByRole('button', { pressed: false })).toBeInTheDocument();
  });
});
