import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const adminId = '00000000-0000-0000-0000-000000000001'
const otherId = '00000000-0000-0000-0000-000000000002'

test('Club and checkout in isolated PostgreSQL', async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  // Only Supabase platform scaffolding is emulated. Application SQL runs unchanged.
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated;
    insert into auth.users values ('${adminId}', 'holokira@gmail.com'), ('${otherId}', 'other@example.com');
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid, bucket_id text, name text);
    alter table storage.objects enable row level security;
    create function storage.foldername(text) returns text[] language sql as $$ select string_to_array($1, '/') $$;
  `)
  const schema = await readFile(new URL('../supabase-schema.sql', import.meta.url), 'utf8')
  await db.exec(schema)
  const role = async (name, uid = '') => {
    await db.exec('reset role')
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid])
    await db.exec(`set role ${name}`)
  }
  const owner = () => db.exec('reset role')
  const read = async (sql, params = []) => (await db.query(sql, params)).rows
  const card = async (id) => (await read('select * from public.cards where id=$1', [id]))[0]
  const draft = (id, stock = 1) => ({ id, name: id, card_set: 'Test', rarity: 'Rare', type: 'Feu', condition: 'Excellent', language: 'Japonais', grade: 'Raw', price: 10, stock, status: 'available', image_urls: [], thumbnail_urls: [], negotiable: false, featured: false, is_japanese: true, is_vintage: false, is_graded: false, is_promo: false, color: '#db2a2a', private_note: 'admin secret' })
  const save = async (cards) => (await read('select public.admin_save_cards($1::jsonb) as cards', [JSON.stringify(cards)]))[0].cards
  const reserve = async (id, lines, override = {}) => (await read('select public.create_reservation($1::jsonb,$2::jsonb) as receipt', [JSON.stringify({ id, customer_name: 'Test Client', customer_email: id+'@example.com', customer_message: 'Please reserve.', reserved_until: '2099-01-01', ...override }), JSON.stringify(lines.map(([card_id, quantity]) => ({ card_id, quantity, unit_price: 0.01 })))]))[0].receipt
  const transition = (id, status) => db.query('select public.admin_transition_reservation($1,$2)', [id, status])

  await db.exec(await readFile(new URL('../supabase/migrations/20261230202216_holokira_collection_and_bundle_discounts.sql', import.meta.url), 'utf8'))
  await db.exec(await readFile(new URL('../supabase/migrations/20261231112624_holokira_club_reservations.sql', import.meta.url), 'utf8'))
  await db.exec(await readFile(new URL('../supabase/migrations/20261231113215_preserve_offer_owner_on_counter.sql', import.meta.url), 'utf8'))
  await role('authenticated',adminId)
  await save([draft('club01',80)])
  await db.exec("insert into public.hk_codes values ('TEST15',15,true),('TEST02',2,true),('OFF',20,false)")
  await t.test('server uses only the best active discount and rejects inactive codes atomically',async()=>{
    await role('anon')
    for (const [qty,code,expected] of [[1,'',10],[3,'',28.5],[5,'',45],[5,'test02',45],[5,'test15',42.5]]){
      const receipt=await reserve('RESA-'+qty+'-'+code,[['club01',qty]],{coupon:code})
      assert.equal(receipt.total,expected)
    }
    const before=(await card('club01')).stock
    await assert.rejects(reserve('RESA-invalid',[['club01',1]],{coupon:'OFF'}))
    assert.equal((await card('club01')).stock,before)
  })
  const account=async()=>(await read('select public.hk_account() a'))[0].a
  await t.test('account shows only linked reservations and preserves offer ownership after a counter',async()=>{
    await role('authenticated',otherId)
    await reserve('RESA-linked',[['club01',1]])
    await db.exec("insert into hk_offers(card_id,email,amount) values ('club01','other@example.org',8);insert into hk_club(album) values(array['club01'])")
    assert.equal((await account()).orders.length,1)
    await role('authenticated',adminId)
    assert.equal((await account()).orders,null)
    await db.exec("update hk_offers set counter=9, member=auth.uid()")
    await role('authenticated',otherId)
    assert.equal((await account()).offers[0].counter,9)
    assert.deepEqual(await read('select * from public.hk_codes'),[])
    await role('anon')
    await assert.rejects(read('select * from public.hk_club'))
  })
  await t.test('reviews require a completed order and moderation',async()=>{
    const review="insert into hk_reviews(order_id,stars,body) values ('RESA-linked',5,'Excellent')"
    await role('authenticated',otherId)
    await assert.rejects(db.exec(review))
    await role('authenticated',adminId)
    await transition('RESA-linked','Terminée')
    await role('authenticated',otherId)
    await db.exec(review)
    assert.deepEqual(await read('select * from hk_testimonials()'),[])
    await role('authenticated',adminId)
    await db.exec("update hk_reviews set published=true")
    await role('anon')
    assert.deepEqual(await read('select * from hk_testimonials()'),[{stars:5,body:'Excellent'}])
  })
  await owner()
})

import {deal, messagePrefix, restoreCart} from '../src/shop.js'
test('cart recovers duplicate lines and rejects corrupted browser data',()=>{
  assert.deepEqual(restoreCart([null,{id:'a',qty:1},{id:'a',qty:2},{id:'b',qty:-2},{id:'z',qty:'3'}]),[{id:'a',qty:3}])
  assert.deepEqual(restoreCart({}),[])
})
test('browser totals round once and never stack discount codes',()=>{
  for (const [qty,rate,total] of [[1,0,10.05],[3,0,28.64],[5,0,45.23],[5,2,45.23],[5,15,42.71]]){
    assert.equal(deal([{card:{price:10.05},qty}],rate).total,total)
  }
  assert.equal(messagePrefix(''),'')
  assert.equal(messagePrefix('Colissimo'),'Livraison souhaitée · Colissimo\n')
})
