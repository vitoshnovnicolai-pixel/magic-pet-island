import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root=new URL('../',import.meta.url);
test('market listings are server-only, unique, removable and do not charge Stars',()=>{
 const sql=readFileSync(new URL('supabase/migrations/202612290001_marketplace_foundation.sql',root),'utf8');
 const revision=readFileSync(new URL('supabase/migrations/202612290003_marketplace_revision_sync.sql',root),'utf8');
 const api=readFileSync(new URL('supabase/functions/pet-api/index.ts',root),'utf8');
 const html=readFileSync(new URL('docs/index.html',root),'utf8');
 const app=readFileSync(new URL('docs/app.mjs',root),'utf8');
 assert.match(sql,/market_listings_one_active_instance_idx/);assert.match(sql,/enable row level security/i);assert.match(sql,/from anon, authenticated/);assert.match(sql,/security definer/);assert.match(sql,/revision = v_revision \+ 1/);
 assert.match(revision,/\{revision\}'/);assert.match(revision,/market_cancel_listing/);const relisting=readFileSync(new URL('supabase/migrations/202612290004_marketplace_relisting.sql',root),'utf8');assert.match(relisting,/where status in \('listed','reserved'\)/);
 assert.match(sql,/market_cancel_listing/);assert.match(api,/verifyInitData/);assert.match(api,/market_list_item/);assert.match(api,/market_cancel_listing/);assert.match(api,/market_browse/);assert.match(api,/farmDrop=action\.type==='harvest'&&\['1\.3\.0','1\.4\.0'\]\.includes\(action\.clientVersion\)/);
 assert.match(html,/id="weekly-card"/);assert.match(app,/WEEKLY_FIND_GOAL/);assert.match(html,/id="market-price"/);assert.match(html,/id="market-board"/);assert.match(app,/data-market-list/);assert.match(app,/data-market-cancel/);assert.match(app,/Покупка скоро/);assert.doesNotMatch(app,/openInvoice\(/);
});
