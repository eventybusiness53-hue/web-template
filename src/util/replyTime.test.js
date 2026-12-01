import { firstReplyHours, getReplyTime, medianReplyHours, replyTimeBucket } from './replyTime';

describe('firstReplyHours', () => {
  const transitions = [{ createdAt: '2026-12-01T10:00:00Z', by: 'customer' }];

  it('uses the first venue message', () => {
    const messages = [
      { createdAt: '2026-12-01T10:01:00Z', senderId: 'guest' },
      { createdAt: '2026-12-01T13:00:00Z', senderId: 'venue' },
      { createdAt: '2026-12-01T15:00:00Z', senderId: 'venue' },
    ];
    expect(firstReplyHours({ transitions, messages, providerId: 'venue' })).toEqual(3);
  });

  it('counts a venue transition such as an offer', () => {
    const withOffer = [...transitions, { createdAt: '2026-12-01T12:00:00Z', by: 'provider' }];
    expect(firstReplyHours({ transitions: withOffer, messages: [], providerId: 'venue' })).toEqual(
      2
    );
  });

  it('is null without a reply', () => {
    expect(firstReplyHours({ transitions, messages: [], providerId: 'venue' })).toBeNull();
    expect(firstReplyHours({ transitions: [], messages: [], providerId: 'venue' })).toBeNull();
  });
});

describe('medianReplyHours', () => {
  it('needs enough samples', () => {
    expect(medianReplyHours([1, 2])).toBeNull();
  });
  it('takes the median', () => {
    expect(medianReplyHours([5, 1, 3])).toEqual(3);
    expect(medianReplyHours([1, 2, 3, 40])).toEqual(2.5);
  });
});

describe('replyTimeBucket', () => {
  it('maps hours to a phrase', () => {
    expect(replyTimeBucket(0.5)).toEqual('hour');
    expect(replyTimeBucket(3)).toEqual('fewHours');
    expect(replyTimeBucket(20)).toEqual('day');
    expect(replyTimeBucket(50)).toEqual('days');
    expect(replyTimeBucket(undefined)).toBeNull();
  });
});

describe('getReplyTime', () => {
  const user = data => ({ attributes: { profile: { publicData: { quickvenueReply: data } } } });
  it('reads a saved reply time', () => {
    expect(getReplyTime(user({ hours: 2, samples: 4 }))).toEqual({ hours: 2, samples: 4 });
  });
  it('ignores too few samples or missing data', () => {
    expect(getReplyTime(user({ hours: 2, samples: 1 }))).toBeNull();
    expect(getReplyTime({})).toBeNull();
  });
});
