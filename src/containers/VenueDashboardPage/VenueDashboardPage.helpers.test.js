import {
  enquiriesNeedingReply,
  findQuietDates,
  summariseDashboard,
  upcomingLiveOffers,
} from './VenueDashboardPage.helpers';

const listing = (id, offerDate, state = 'published') => ({
  id: { uuid: id },
  attributes: { state, publicData: { offer_date: offerDate } },
});

describe('VenueDashboardPage helpers', () => {
  // Monday 1 March 2027
  const today = '2027-03-01';

  it('finds upcoming Fri–Sun dates with no offer of any status', () => {
    const byDate = { '2027-03-05': [listing('a', '2027-03-05', 'closed')] };
    expect(findQuietDates(byDate, today, 14)).toEqual([
      '2027-03-06',
      '2027-03-07',
      '2027-03-12',
      '2027-03-13',
      '2027-03-14',
    ]);
    expect(findQuietDates({}, today, 60, 3)).toHaveLength(3);
  });

  it('lists published offers from today onwards, soonest first', () => {
    const offers = upcomingLiveOffers(
      [
        listing('later', '2027-04-02'),
        listing('past', '2027-02-20'),
        listing('draft', '2027-03-03', 'draft'),
        listing('soon', '2027-03-01'),
        listing('undated', 'Sun 22 Feb'),
      ],
      today
    );
    expect(offers.map(l => l.id.uuid)).toEqual(['soon', 'later']);
  });

  it('puts the longest-waiting enquiries first', () => {
    const item = (id, iso, actionNeeded) => ({
      tx: { id: { uuid: id }, attributes: { lastTransitionedAt: new Date(iso) } },
      stateData: { actionNeeded },
    });
    const result = enquiriesNeedingReply([
      item('new', '2027-03-01T10:00:00Z', true),
      item('done', '2027-02-01T10:00:00Z', false),
      item('old', '2027-02-27T10:00:00Z', true),
    ]);
    expect(result.map(r => r.tx.id.uuid)).toEqual(['old', 'new']);
  });

  it('summarises everything together', () => {
    const summary = summariseDashboard({
      listings: [listing('a', '2027-03-05')],
      enquiries: [],
      todayIso: today,
    });
    expect(summary.hasListings).toBe(true);
    expect(summary.liveOffers).toHaveLength(1);
    expect(summary.quietDates[0]).toBe('2027-03-06');
  });
});

describe('setupChecklist', () => {
  const { setupChecklist } = require('./VenueDashboardPage.helpers');
  const listing = (attrs, images = []) => ({
    attributes: { state: 'published', ...attrs },
    images,
  });

  it('starts with everything to do', () => {
    const items = setupChecklist({ currentUser: {}, listings: [], todayIso: '2027-01-01' });
    expect(items.map(i => i.done)).toEqual([false, false, false, false, false]);
    expect(items[1].link.name).toEqual('NewListingPage');
  });

  it('ticks off finished steps', () => {
    const items = setupChecklist({
      currentUser: { profileImage: { id: 'img' }, attributes: { stripeConnected: true } },
      listings: [
        listing({ publicData: { standard_price: 9000, offer_date: '2027-02-01' } }, [{ id: 1 }]),
      ],
      todayIso: '2027-01-01',
    });
    expect(items.every(i => i.done)).toBe(true);
  });

  it('does not count past or draft offers', () => {
    const items = setupChecklist({
      currentUser: {},
      listings: [
        listing({ publicData: { offer_date: '2026-12-01' } }),
        { attributes: { state: 'draft', publicData: { offer_date: '2027-03-01' } } },
      ],
      todayIso: '2027-01-01',
    });
    expect(items.find(i => i.key === 'offer').done).toBe(false);
  });
});
