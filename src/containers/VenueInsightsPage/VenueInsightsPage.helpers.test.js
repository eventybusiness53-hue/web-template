import { types as sdkTypes } from '../../util/sdkLoader';
import {
  enquiriesByMonth,
  guestInsights,
  offerCounts,
  topListingsByEnquiries,
} from './VenueInsightsPage.helpers';

const { Money } = sdkTypes;

const tx = (createdAt, listingId, title, details) => ({
  attributes: {
    createdAt: new Date(createdAt),
    protectedData: details ? { quickvenueEnquiry: details } : {},
  },
  listing: listingId ? { id: { uuid: listingId }, attributes: { title } } : null,
});

describe('VenueInsightsPage helpers', () => {
  it('counts enquiries per month for the last six months', () => {
    const now = new Date(2027, 2, 15); // 15 March 2027 local time
    const result = enquiriesByMonth(
      [
        tx(new Date(2027, 2, 2), 'a'),
        tx(new Date(2027, 2, 20), 'a'),
        tx(new Date(2027, 0, 5), 'b'),
        tx(new Date(2026, 5, 1), 'b'), // older than six months
      ],
      now
    );
    expect(result.map(m => m.label)).toEqual(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']);
    expect(result.map(m => m.count)).toEqual([0, 0, 0, 1, 0, 2]);
  });

  it('ranks listings by enquiries', () => {
    const top = topListingsByEnquiries([
      tx('2027-03-01', 'a', 'Garden'),
      tx('2027-03-02', 'b', 'Hall'),
      tx('2027-03-03', 'b', 'Hall'),
      tx('2027-03-04', null),
    ]);
    expect(top).toEqual([
      { id: 'b', title: 'Hall', count: 2 },
      { id: 'a', title: 'Garden', count: 1 },
    ]);
  });

  it('summarises what guests told us', () => {
    const result = guestInsights([
      tx('2027-03-01', 'a', 'x', { guests: 80, budget: 8000, dateFlexible: true }),
      tx('2027-03-01', 'a', 'x', { guests: 60, dateFlexible: false }),
      tx('2027-03-01', 'a', 'x', { guests: 100, dateFlexible: true }),
      tx('2027-03-01', 'a', 'x'),
    ]);
    expect(result).toEqual({
      withDetails: 3,
      averageGuests: 80,
      averageBudget: 8000,
      flexiblePercent: 67,
    });
    expect(guestInsights([]).averageGuests).toBeNull();
  });

  it('counts offers by status and saving', () => {
    const listing = (state, standard) => ({
      attributes: {
        state,
        price: new Money(10000, 'AUD'),
        publicData: standard ? { standard_price: standard } : {},
      },
    });
    expect(
      offerCounts([
        listing('published', 140),
        listing('closed'),
        listing('draft'),
        listing('published'),
      ])
    ).toEqual({ live: 2, paused: 1, draft: 1, withSaving: 1 });
  });
});
