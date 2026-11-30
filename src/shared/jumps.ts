/** Most jump hosts in a row; real setups use one or two. */
export const MAX_JUMPS = 8;

interface Linked {
  id: string;
  name?: string;
  jumpId?: string;
}

/**
 * The jump hosts to go through to reach `target`, outermost first (`ssh -J a,b target` → [a, b]).
 * Throws when a jump host is missing or the chain loops back on itself.
 */
export function jumpChain<T extends Linked>(all: T[], target: Linked): T[] {
  const chain: T[] = [];
  const seen = new Set([target.id]);
  let jumpId = target.jumpId;
  while (jumpId) {
    const jump = all.find((c) => c.id === jumpId);
    if (!jump) throw new Error('The jump host for this server no longer exists. Edit the server and pick another one.');
    if (seen.has(jump.id)) throw new Error(`Jump hosts loop back on themselves (at "${jump.name ?? jump.id}")`);
    if (chain.length >= MAX_JUMPS) throw new Error(`More than ${MAX_JUMPS} jump hosts in a row`);
    seen.add(jump.id);
    chain.unshift(jump);
    jumpId = jump.jumpId;
  }
  return chain;
}

/** Whether `candidate` can be the jump host of `targetId` without creating a loop. */
export function canJumpVia(all: Linked[], targetId: string | undefined, candidate: Linked): boolean {
  if (candidate.id === targetId) return false;
  try {
    return !jumpChain(all, candidate).some((c) => c.id === targetId);
  } catch {
    return false;
  }
}
