import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import CategoryBar, { activeCategory } from './CategoryBar';

const { screen } = testingLibrary;

describe('CategoryBar', () => {
  it('works out the active category from the search', () => {
    expect(activeCategory({})).toEqual('all');
    expect(activeCategory({ pub_categoryLevel1: 'wedding' })).toEqual('wedding');
    expect(activeCategory({ keywords: 'rooftop' })).toEqual('rooftop');
    expect(activeCategory({ keywords: 'something else' })).toBeNull();
  });

  it('links each category to search', () => {
    render(<CategoryBar />);
    expect(screen.getAllByRole('link')).toHaveLength(9);
    expect(screen.getByText('CategoryBar.wedding').closest('a')).toHaveAttribute(
      'href',
      '/s?pub_categoryLevel1=wedding'
    );
  });
});
