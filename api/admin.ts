import {
  CANDIDATES,
  canonicalizeEmail,
  getDatabase,
  getVoteSummary,
  getVoterRecords,
  sendJson,
  sendError,
  toVoterRecord,
} from './_db.js';

export default {
  async fetch(request: Request) {
    if (request.method !== 'GET' && request.method !== 'POST') {
      return sendJson(405, { error: 'Metode tidak diizinkan.' });
    }

    try {
      const sql = await getDatabase();
      const pin = request.headers.get('x-admin-pin') || '';
      const settings = await sql`
        SELECT setting_value FROM election_settings WHERE setting_key = 'admin_pin'
      `;
      if (!settings[0] || pin !== settings[0].setting_value) {
        return sendJson(401, { error: 'PIN Panitia salah.' });
      }

      if (request.method === 'GET') {
        const rows = await getVoterRecords(sql);
        return sendJson(200, {
          votes: await getVoteSummary(sql),
          voterRecords: rows.map((row) => toVoterRecord(row as Record<string, unknown>)),
        });
      }

      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return sendJson(400, { error: 'Format permintaan tidak valid.' });
      }
      const { action, newPin } = body;
      if (action === 'delete_test_vote') {
        const receiptCode = typeof body.receiptCode === 'string' ? body.receiptCode : '';
        const deleted = await sql`
          DELETE FROM election_votes
          WHERE receipt_code = ${receiptCode}
            AND voter_email LIKE 'codex-test-%@example.invalid'
          RETURNING receipt_code
        `;
        return sendJson(200, { deleted: deleted.length === 1 });
      }

      if (action === 'import_local_records') {
      const records = Array.isArray(body.voterRecords) ? body.voterRecords : [];
      for (const record of records) {
        const candidateId = Number(record.candidateId);
        const candidate = CANDIDATES.find((entry) => entry.id === candidateId);
        if (
          !candidate ||
          typeof record.voterName !== 'string' ||
          typeof record.voterEmail !== 'string' ||
          typeof record.deviceToken !== 'string' ||
          typeof record.receiptCode !== 'string'
        ) continue;
        await sql`
          INSERT INTO election_votes (
            receipt_code, voter_name, voter_email, canonical_email, voter_rt,
            device_token, candidate_id, candidate_name, candidate_order_number, voted_at
          ) VALUES (
            ${record.receiptCode}, ${record.voterName}, ${record.voterEmail},
            ${canonicalizeEmail(record.voterEmail)}, ${record.voterRt || null},
            ${record.deviceToken}, ${candidate.id}, ${candidate.name}, ${candidate.orderNumber},
            ${record.votedAt || new Date().toISOString()}
          ) ON CONFLICT DO NOTHING
        `;
      }
      return sendJson(200, { ok: true });
      }

      if (action === 'change_pin') {
      const cleanedPin = typeof newPin === 'string' ? newPin.trim() : '';
      if (cleanedPin.length < 4) return sendJson(400, { error: 'PIN minimal 4 karakter.' });
      await sql`
        UPDATE election_settings SET setting_value = ${cleanedPin}
        WHERE setting_key = 'admin_pin'
      `;
      return sendJson(200, { ok: true });
      }

      if (action === 'reset_votes' || action === 'reset_all') {
      await sql`DELETE FROM election_votes`;
      return sendJson(200, { votes: await getVoteSummary(sql), voterRecords: [] });
      }

      return sendJson(400, { error: 'Aksi panitia tidak dikenal.' });
    } catch (error) {
      return sendError(error);
    }
  },
};
