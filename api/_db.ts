import { neon } from '@neondatabase/serverless';

let schemaInitialization: Promise<void> | null = null;

export async function getDatabase() {
  const connectionString =
    process.env.DATABASE_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_URL_NON_POOLING;

  if (!connectionString) {
    throw new Error('Database Neon belum terhubung ke environment Vercel.');
  }

  const sql = neon(connectionString);
  if (!schemaInitialization) {
    schemaInitialization = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS election_votes (
          receipt_code TEXT PRIMARY KEY,
          voter_name TEXT NOT NULL,
          voter_email TEXT NOT NULL,
          canonical_email TEXT NOT NULL UNIQUE,
          voter_rt TEXT,
          device_token TEXT NOT NULL UNIQUE,
          candidate_id INTEGER NOT NULL CHECK (candidate_id BETWEEN 1 AND 6),
          candidate_name TEXT NOT NULL,
          candidate_order_number TEXT NOT NULL,
          voted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS election_settings (
          setting_key TEXT PRIMARY KEY,
          setting_value TEXT NOT NULL
        )
      `;
      await sql`
        INSERT INTO election_settings (setting_key, setting_value)
        VALUES ('admin_pin', ${process.env.ADMIN_PIN?.trim() || process.env.VITE_ADMIN_PIN?.trim() || '2027'})
        ON CONFLICT (setting_key) DO NOTHING
      `;
    })().catch((error: unknown) => {
      schemaInitialization = null;
      throw error;
    });
  }
  await schemaInitialization;

  return sql;
}

export const CANDIDATES = [
  { id: 1, name: 'Bp. Suranta', orderNumber: '01' },
  { id: 2, name: 'Bp. Tri Yulianto', orderNumber: '02' },
  { id: 3, name: 'Bp. Sugiyanto', orderNumber: '03' },
  { id: 4, name: 'Bp. Waluyo', orderNumber: '04' },
  { id: 5, name: 'Bp. Riyan Sabekti', orderNumber: '05' },
  { id: 6, name: 'Bp. Tri Wiyatno', orderNumber: '06' },
] as const;

export function canonicalizeEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex === -1) return normalized;

  let local = normalized.slice(0, atIndex);
  let domain = normalized.slice(atIndex + 1);
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    domain = 'gmail.com';
    const plusIndex = local.indexOf('+');
    if (plusIndex !== -1) local = local.slice(0, plusIndex);
    local = local.replace(/\./g, '');
  }

  return `${local}@${domain}`;
}

export async function getVoteSummary(sql: Awaited<ReturnType<typeof getDatabase>>) {
  const rows = await sql`
    SELECT candidate_id, COUNT(*)::int AS votes
    FROM election_votes
    GROUP BY candidate_id
  `;
  const votes = CANDIDATES.map((candidate) => ({ id: candidate.id, votes: 0 }));
  for (const row of rows) {
    const candidate = votes.find((entry) => entry.id === Number(row.candidate_id));
    if (candidate) candidate.votes = Number(row.votes);
  }
  return votes;
}

export async function getVoterRecords(sql: Awaited<ReturnType<typeof getDatabase>>) {
  return sql`
    SELECT receipt_code, voter_name, voter_email, canonical_email, voter_rt,
      device_token, candidate_id, candidate_name, candidate_order_number, voted_at
    FROM election_votes
    ORDER BY voted_at DESC
  `;
}

export function toVoterRecord(row: Record<string, unknown>) {
  return {
    receiptCode: row.receipt_code,
    voterName: row.voter_name,
    voterEmail: row.voter_email,
    canonicalEmail: row.canonical_email,
    voterRt: row.voter_rt || undefined,
    deviceToken: row.device_token,
    candidateId: Number(row.candidate_id),
    candidateName: row.candidate_name,
    candidateOrderNumber: row.candidate_order_number,
    votedAt: new Date(String(row.voted_at)).toISOString(),
  };
}

export function createReceiptCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `KM27-${suffix}`;
}

export function sendError(error: unknown) {
  console.error('Election API error:', error);
  const missingDatabase = error instanceof Error && error.message.includes('belum terhubung');
  return sendJson(missingDatabase ? 503 : 500, {
    error: missingDatabase ? error.message : 'Terjadi kesalahan server saat menyimpan data.',
  });
}

export function sendJson(status: number, body: unknown) {
  return Response.json(body, { status });
}
