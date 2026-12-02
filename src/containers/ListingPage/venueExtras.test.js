import { calendarMonths, monthDays, offersByDate } from './venueExtras';

const listing = (id, date) => ({
  id: { uuid: id },
  attributes: { publicData: { offer_date: date } },
});

describe('venue extras', () => {
  it('keys upcoming offers by date', () => {
    const map = offersByDate(
      [listing('a', '2027-02-13'), listing('b', '2026-01-01'), listing('c', '2027-02-13')],
      '2027-01-01'
    );
    expect(Object.keys(map)).toEqual(['2027-02-13']);
    expect(map['2027-02-13'].id.uuid).toEqual('a');
  });

  it('lays out a month starting on Monday', () => {
    const feb2026 = monthDays(2026, 2); // 1 Feb 2026 is a Sunday
    expect(feb2026.slice(0, 6).every(d => d === null)).toBe(true);
    expect(feb2026[6]).toEqual({ iso: '2026-02-01', day: 1 });
    expect(feb2026.filter(Boolean)).toHaveLength(28);
  });

  it('shows the selected month and the next, across a year end', () => {
    expect(calendarMonths('2026-12-20', '2026-12-01')).toEqual([
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
    ]);
    expect(calendarMonths(undefined, '2027-03-05')).toEqual([
      { year: 2027, month: 3 },
      { year: 2027, month: 4 },
    ]);
  });
});
