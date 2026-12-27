// Supabase Edge Function: sync-google-sheets
// Optional authoritative sync layer from an authorized Google Sheet into
// `malhar_medicines` / `malhar_medicine_batches`, logging every run in
// `malhar_stock_sync_logs`.
//
// Required Edge Function Secrets (NEVER put in frontend env):
// - SUPABASE_URL
// - SUPABASE_SERVICE_ROLE_KEY
// - GOOGLE_SHEETS_API_KEY (or authorized service account flow)
// - GOOGLE_SHEETS_ID
// - GOOGLE_SHEETS_RANGE (default: Inventory!A1:M500)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ColumnMapping {
  sku: string;
  name: string;
  brand_name?: string;
  salt_composition?: string;
  manufacturer?: string;
  mrp?: string;
  quantity?: string;
  batch_number?: string;
  expiry_date?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const sheetsApiKey = Deno.env.get('GOOGLE_SHEETS_API_KEY') ?? '';
  const sheetId = Deno.env.get('GOOGLE_SHEETS_ID') ?? '';
  const defaultRange = Deno.env.get('GOOGLE_SHEETS_RANGE') ?? 'Inventory!A1:M500';

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Server configuration incomplete.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);

  // Verify caller JWT & role
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  const { data: userData, error: authErr } = await admin.auth.getUser(token);
  if (authErr || !userData?.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: roles } = await admin
    .from('malhar_user_roles')
    .select('role_code')
    .eq('user_id', userData.user.id);
  const allowed = (roles ?? []).some((r) =>
    ['super_admin', 'store_owner', 'inventory_manager'].includes(r.role_code)
  );
  if (!allowed) {
    return new Response(JSON.stringify({ error: 'Forbidden: insufficient role.' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!sheetsApiKey || !sheetId) {
    await admin.from('malhar_stock_sync_logs').insert({
      source_type: 'google_sheets',
      status: 'failed',
      authoritative_source: 'supabase',
      error_summary: [{ message: 'Google Sheets secrets (GOOGLE_SHEETS_API_KEY / GOOGLE_SHEETS_ID) are not configured.' }],
      triggered_by: userData.user.id,
      completed_at: new Date().toISOString(),
    });
    return new Response(
      JSON.stringify({
        error: 'Google Sheets integration is not yet configured. Add GOOGLE_SHEETS_API_KEY and GOOGLE_SHEETS_ID in Supabase Edge Function Secrets.',
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body = await req.json().catch(() => ({}));
  const mapping: ColumnMapping = body.mapping ?? {
    sku: 'SKU',
    name: 'Medicine Name',
    brand_name: 'Brand',
    salt_composition: 'Salt',
    manufacturer: 'Manufacturer',
    mrp: 'MRP',
    quantity: 'Quantity',
    batch_number: 'Batch',
    expiry_date: 'Expiry',
  };
  const range = typeof body.range === 'string' && body.range.trim() ? body.range.trim() : defaultRange;

  const { data: logRow } = await admin
    .from('malhar_stock_sync_logs')
    .insert({
      source_type: 'google_sheets',
      status: 'running',
      authoritative_source: 'google_sheets',
      triggered_by: userData.user.id,
    })
    .select('id')
    .single();

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?key=${encodeURIComponent(sheetsApiKey)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Google Sheets API HTTP ${resp.status}`);
    const sheet = await resp.json();
    const values: string[][] = sheet.values ?? [];
    if (values.length < 2) throw new Error('Sheet has no data rows below headers.');

    const headers = values[0].map((h) => h.trim());
    const idx = (col?: string) => (col ? headers.indexOf(col) : -1);

    let processed = 0;
    let created = 0;
    let updated = 0;
    let skipped = 0;
    let failed = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let r = 1; r < values.length; r++) {
      processed++;
      const row = values[r];
      const sku = row[idx(mapping.sku)]?.trim();
      const name = row[idx(mapping.name)]?.trim();
      if (!sku || !name) {
        skipped++;
        continue;
      }

      try {
        const mrpRaw = Number(row[idx(mapping.mrp)] ?? 0);
        const mrp = Number.isFinite(mrpRaw) && mrpRaw >= 0 ? mrpRaw : 0;

        const { data: existing } = await admin
          .from('malhar_medicines')
          .select('id')
          .eq('sku', sku)
          .maybeSingle();

        const payload = {
          sku,
          name,
          brand_name: idx(mapping.brand_name) >= 0 ? (row[idx(mapping.brand_name)] ?? '').trim() : '',
          salt_composition: idx(mapping.salt_composition) >= 0 ? (row[idx(mapping.salt_composition)] ?? '').trim() : '',
          manufacturer: idx(mapping.manufacturer) >= 0 ? (row[idx(mapping.manufacturer)] ?? '').trim() : '',
          mrp,
          is_illustrative: false,
          source_system: 'google_sheets',
        };

        let medId: string;
        if (existing?.id) {
          await admin.from('malhar_medicines').update(payload).eq('id', existing.id);
          medId = existing.id;
          updated++;
        } else {
          const { data: inserted, error: insErr } = await admin
            .from('malhar_medicines')
            .insert(payload)
            .select('id')
            .single();
          if (insErr) throw insErr;
          medId = inserted.id;
          created++;
        }

        const batchNo = idx(mapping.batch_number) >= 0 ? (row[idx(mapping.batch_number)] ?? '').trim() : '';
        const expiry = idx(mapping.expiry_date) >= 0 ? (row[idx(mapping.expiry_date)] ?? '').trim() : '';
        const qtyRaw = idx(mapping.quantity) >= 0 ? Number(row[idx(mapping.quantity)] ?? 0) : 0;
        if (batchNo && expiry && Number.isFinite(qtyRaw) && qtyRaw >= 0) {
          await admin.from('malhar_medicine_batches').upsert(
            {
              medicine_id: medId,
              batch_number: batchNo,
              expiry_date: expiry,
              mrp,
              quantity: Math.floor(qtyRaw),
            },
            { onConflict: 'medicine_id,batch_number' }
          );
        }
      } catch (rowErr) {
        failed++;
        errors.push({ row: r + 1, message: String(rowErr) });
      }
    }

    const finalStatus = failed === 0 ? 'success' : failed < processed ? 'partial' : 'failed';
    await admin
      .from('malhar_stock_sync_logs')
      .update({
        status: finalStatus,
        rows_processed: processed,
        rows_created: created,
        rows_updated: updated,
        rows_skipped: skipped,
        rows_failed: failed,
        error_summary: errors.slice(0, 25),
        completed_at: new Date().toISOString(),
      })
      .eq('id', logRow?.id);

    await admin.from('malhar_website_settings').upsert({
      key: 'sync_policy',
      value: {
        authoritative_source: 'google_sheets',
        google_sheets_connected: true,
        marg_erp_connected: false,
        last_synced_at: new Date().toISOString(),
      },
      is_public: false,
    });

    return new Response(
      JSON.stringify({ status: finalStatus, processed, created, updated, skipped, failed }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    await admin
      .from('malhar_stock_sync_logs')
      .update({
        status: 'failed',
        error_summary: [{ message: String(err) }],
        completed_at: new Date().toISOString(),
      })
      .eq('id', logRow?.id);

    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
