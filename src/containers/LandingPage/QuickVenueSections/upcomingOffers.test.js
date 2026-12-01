import { daysUntil, pickUpcomingOffers } from './upcomingOffers';

const offer = (id, date) => ({
  id: { uuid: id },
  attributes: { publicData: { offer_date: date } },
});

describe('upcoming offers', () => {
  it('counts days across a month end', () => {
    expect(daysUntil('2027-03-02', '2027-02-27')).toEqual(3);
    expect(daysUntil(undefined, '2027-02-27')).toBeNull();
  });

  it('keeps offers in the next three weeks, soonest first', () => {
    const result = pickUpcomingOffers(
      [
        offer('later', '2027-03-30'),
        offer('soon', '2027-03-05'),
        offer('today', '2027-03-01'),
        offer('past', '2027-02-20'),
        offer('none', undefined),
        offer('edge', '2027-03-22'),
      ],
      '2027-03-01'
    );
    expect(result.map(l => l.id.uuid)).toEqual(['today', 'soon', 'edge']);
  });
});
