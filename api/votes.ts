import {
  CANDIDATES,
  canonicalizeEmail,
  createReceiptCode,
  getDatabase,
  getVoteSummary,
  sendJson,
  sendError,
} from './_db';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    try {
      const sql = await getDatabase();
      return sendJson(res, 200, { votes: await getVoteSummary(sql) });
    } catch (error) {
      return sendError(res, error);
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Metode tidak diizinkan.' });
  }

  const { candidateId, voterName, voterEmail, voterRt, deviceToken } = req.body ?? {};
  const candidate = CANDIDATES.find((entry) => entry.id === Number(candidateId));
  const name = typeof voterName === 'string' ? voterName.trim() : '';
  const email = typeof voterEmail === 'string' ? voterEmail.trim().toLowerCase() : '';
  const token = typeof deviceToken === 'string' ? deviceToken.trim() : '';

  if (!candidate || name.length < 2 || !EMAIL_REGEX.test(email) || !token.startsWith('KMDEV-')) {
    return sendJson(res, 400, { error: 'Data pemilih atau kandidat tidak valid.' });
  }

  try {
    const sql = await getDatabase();
    const receiptCode = createReceiptCode();
    const votedAt = new Date().toISOString();
    const rows = await sql`
      INSERT INTO election_votes (
        receipt_code, voter_name, voter_email, canonical_email, voter_rt,
        device_token, candidate_id, candidate_name, candidate_order_number, voted_at
      ) VALUES (
        ${receiptCode}, ${name}, ${email}, ${canonicalizeEmail(email)},
        ${typeof voterRt === 'string' ? voterRt.trim() || null : null},
        ${token}, ${candidate.id}, ${candidate.name}, ${candidate.orderNumber}, ${votedAt}
      )
      RETURNING receipt_code
    `;

    return sendJson(res, 201, {
      receipt: {
        receiptCode: rows[0].receipt_code,
        candidateId: candidate.id,
        candidateName: candidate.name,
        candidateOrderNumber: candidate.orderNumber,
        voterName: name,
        voterEmail: email,
        voterRt: typeof voterRt === 'string' ? voterRt.trim() || undefined : undefined,
        deviceToken: token,
        votedAt,
      },
      votes: await getVoteSummary(sql),
    });
  } catch (error) {
    if ((error as { code?: string })?.code === '23505') {
      return sendJson(res, 409, {
        error: 'Email atau perangkat ini sudah digunakan untuk memilih.',
      });
    }
    return sendError(res, error);
  }
}
