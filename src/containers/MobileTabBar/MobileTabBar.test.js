import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import MobileTabBar from './MobileTabBar';

const { screen } = testingLibrary;

describe('MobileTabBar', () => {
  it('shows explore, saved and log in to visitors, marking the active tab', () => {
    render(<MobileTabBar active="saved" />);
    expect(screen.getAllByRole('link')).toHaveLength(3);
    expect(screen.getByText('MobileTabBar.saved').closest('a')).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByText('MobileTabBar.login')).toBeInTheDocument();
  });
});
