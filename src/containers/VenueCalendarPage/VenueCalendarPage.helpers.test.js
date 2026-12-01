import {
  buildMonthCells,
  groupListingsByOfferDate,
  offerStatus,
  shiftMonth,
} from './VenueCalendarPage.helpers';

const listing = (id, offerDate, state = 'published') => ({
  id: { uuid: id },
  attributes: { state, publicData: { offer_date: offerDate } },
});

describe('VenueCalendarPage helpers', () => {
  it('groups listings by ISO offer date and keeps undated ones apart', () => {
    const { byDate, undated } = groupListingsByOfferDate([
      listing('a', '2027-03-13'),
      listing('b', '2027-03-13', 'closed'),
      listing('c', 'Sun 22 Feb'),
      listing('d', undefined),
    ]);
    expect(byDate['2027-03-13'].map(l => l.id.uuid)).toEqual(['a', 'b']);
    expect(undated.map(l => l.id.uuid)).toEqual(['c', 'd']);
  });

  it('builds a Monday-first month grid with peak dates flagged', () => {
    // March 2027 starts on a Monday and has 31 days
    const cells = buildMonthCells(
      2027,
      3,
      { '2027-03-13': [listing('a', '2027-03-13')] },
      '2027-03-02'
    );
    expect(cells[0].iso).toBe('2027-03-01');
    expect(cells.length % 7).toBe(0);
    const byIso = Object.fromEntries(cells.filter(Boolean).map(c => [c.iso, c]));
    expect(byIso['2027-03-01'].isPast).toBe(true);
    expect(byIso['2027-03-12'].isPeakWithoutOffer).toBe(true); // Friday, no offer
    expect(byIso['2027-03-13'].isPeakWithoutOffer).toBe(false); // Saturday, has an offer
    expect(byIso['2027-03-10'].isPeakWithoutOffer).toBe(false); // Wednesday
  });

  it('pads months that do not start on Monday', () => {
    // February 2027 starts on a Monday too; April 2027 starts on a Thursday
    const cells = buildMonthCells(2027, 4, {}, '2027-01-01');
    expect(cells.slice(0, 3)).toEqual([null, null, null]);
    expect(cells[3].iso).toBe('2027-04-01');
  });

  it('shifts months across years', () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2027, month: 1 }, -1)).toEqual({ year: 2026, month: 12 });
  });

  it('maps listing states to offer statuses', () => {
    expect(offerStatus(listing('a', '', 'published'))).toBe('live');
    expect(offerStatus(listing('a', '', 'closed'))).toBe('paused');
    expect(offerStatus(listing('a', '', 'draft'))).toBe('draft');
    expect(offerStatus(listing('a', '', 'pendingApproval'))).toBe('pending');
  });
});
