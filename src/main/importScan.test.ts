import { describe, expect, it } from 'vitest';
import { emptyVault, type ImportCandidate } from '../shared/types';
import { applyImports } from './importScan';

const cand = (name: string, jump?: string): ImportCandidate => ({
  id: `ssh-config:${name}`,
  source: 'ssh-config',
  name,
  host: `${name}.lan`,
  port: 22,
  username: 'me',
  exists: false,
  jump: jump && `ssh-config:${jump}`,
});

describe('applyImports', () => {
  const scan = { candidates: [cand('bastion'), cand('db', 'bastion')], keyFiles: new Map() };

  it('brings the jump host along and links it', () => {
    const d = emptyVault();
    expect(applyImports(d, scan, ['ssh-config:db'], {})).toMatchObject({ connections: 2 });
    const bastion = d.connections.find((c) => c.name === 'bastion')!;
    expect(d.connections.find((c) => c.name === 'db')!.jumpId).toBe(bastion.id);
  });

  it('links to a jump host that is already saved', () => {
    const d = emptyVault();
    d.connections.push({ id: 'old', updatedAt: 0, name: 'gw', host: 'BASTION.lan', port: 22, username: 'me' });
    expect(applyImports(d, scan, ['ssh-config:db'], {})).toMatchObject({ connections: 1 });
    expect(d.connections.find((c) => c.name === 'db')!.jumpId).toBe('old');
  });
});
