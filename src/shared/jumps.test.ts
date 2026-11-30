import { describe, expect, it } from 'vitest';
import { canJumpVia, jumpChain } from './jumps';

const c = (id: string, jumpId?: string) => ({ id, name: id, jumpId });

describe('jumpChain', () => {
  it('lists jump hosts outermost first', () => {
    const all = [c('a'), c('b', 'a'), c('t', 'b')];
    expect(jumpChain(all, all[2]).map((x) => x.id)).toEqual(['a', 'b']);
    expect(jumpChain(all, all[0])).toEqual([]);
  });

  it('rejects loops and missing jump hosts', () => {
    expect(() => jumpChain([c('a', 'b'), c('b', 'a')], c('a', 'b'))).toThrow(/loop/);
    expect(() => jumpChain([c('a', 'a')], c('a', 'a'))).toThrow(/loop/);
    expect(() => jumpChain([], c('t', 'gone'))).toThrow(/no longer exists/);
  });

  it('only offers jump hosts that do not lead back to the server', () => {
    const all = [c('a'), c('b', 'a'), c('t', 'b')];
    expect(canJumpVia(all, 'a', all[1])).toBe(false); // b goes through a
    expect(canJumpVia(all, 'a', all[0])).toBe(false); // itself
    expect(canJumpVia(all, 't', all[1])).toBe(true);
    expect(canJumpVia(all, undefined, all[2])).toBe(true); // new server
  });
});
