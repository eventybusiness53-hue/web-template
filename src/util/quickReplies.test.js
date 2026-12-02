import {
  addQuickReply,
  getQuickReplies,
  MAX_QUICK_REPLIES,
  quickReplyLabel,
  removeQuickReply,
} from './quickReplies';

describe('quick replies', () => {
  it('reads saved replies from privateData', () => {
    const user = {
      attributes: {
        profile: { privateData: { quickReplies: [{ id: 'a', text: 'Hi' }, { bad: true }] } },
      },
    };
    expect(getQuickReplies(user)).toEqual([{ id: 'a', text: 'Hi' }]);
    expect(getQuickReplies({})).toEqual([]);
  });

  it('adds new replies first, skips duplicates and caps the list', () => {
    let list = addQuickReply([], '  Hello  ', '1');
    expect(list).toEqual([{ id: '1', text: 'Hello' }]);
    expect(addQuickReply(list, 'Hello', '2')).toBe(list);
    expect(addQuickReply(list, '   ', '3')).toBe(list);
    for (let i = 0; i < 20; i++) list = addQuickReply(list, `Reply ${i}`, `id${i}`);
    expect(list).toHaveLength(MAX_QUICK_REPLIES);
    expect(list[0].text).toEqual('Reply 19');
  });

  it('removes a reply and shortens labels', () => {
    expect(removeQuickReply([{ id: 'a', text: 'x' }], 'a')).toEqual([]);
    expect(quickReplyLabel('Thanks for your enquiry! The date is available.', 20)).toEqual(
      'Thanks for your enq…'
    );
  });
});
