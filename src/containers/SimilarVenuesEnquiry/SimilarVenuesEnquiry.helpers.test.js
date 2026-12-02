import { rankSimilarVenues } from './SimilarVenuesEnquiry.helpers';

const listing = (
  id,
  offerDate,
  { author = `a-${id}`, alias = 'default-inquiry/release-1' } = {}
) => ({
  id: { uuid: id },
  author: { id: { uuid: author } },
  attributes: { publicData: { offer_date: offerDate, transactionProcessAlias: alias } },
});

describe('rankSimilarVenues', () => {
  const current = listing('current', '2027-02-20', { author: 'owner' });
  const today = '2027-01-10';

  it('prefers the same date, then nearby dates, then other offers', () => {
    const result = rankSimilarVenues(
      [
        listing('later', '2027-05-01'),
        listing('nearby', '2027-02-23'),
        listing('same', '2027-02-20'),
        listing('none', undefined),
      ],
      current,
      today,
      4
    );
    expect(result.map(l => l.id.uuid)).toEqual(['same', 'nearby', 'later', 'none']);
  });

  it('leaves out the current venue, its owner, past offers and other processes', () => {
    const result = rankSimilarVenues(
      [
        current,
        listing('sameOwner', '2027-02-20', { author: 'owner' }),
        listing('past', '2026-12-01'),
        listing('booking', '2027-02-20', { alias: 'default-booking/release-1' }),
        listing('ok', '2027-02-21'),
      ],
      current,
      today
    );
    expect(result.map(l => l.id.uuid)).toEqual(['ok']);
  });

  it('caps the number of venues', () => {
    const many = ['a', 'b', 'c', 'd', 'e'].map(id => listing(id, '2027-02-20'));
    expect(rankSimilarVenues(many, current, today)).toHaveLength(3);
  });
});
