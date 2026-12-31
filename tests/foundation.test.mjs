import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'

test('both locales have complete and consistent translations', () => {
  const messages = ['en', 'nl'].map((k) =>
    JSON.parse(readFileSync('src/messages/' + k + '.json', 'utf8')),
  )
  assert.deepEqual(Object.keys(messages[0]).sort(), Object.keys(messages[1]).sort())
  for (const k in messages[0]) {
    const [a, b] = messages.map((m) => m[k].match(/{\w+}/g))
    assert.deepEqual(a, b)
  }
})
test('real migration isolates profiles, logs and photos for two authenticated users', async () => {
  const pg = new PGlite()
  try {
    const a = crypto.randomUUID(),
      b = crypto.randomUUID()
    await pg.exec(`
 create role authenticated;
 create role anon;
 create schema auth;
 create schema storage;
 create table auth.users(id uuid primary key);
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
 create table storage.objects(name text,bucket_id text);
 alter table storage.objects enable row level security;
 grant usage on schema auth,storage to authenticated;
 grant all on storage.objects to authenticated;
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('request.jwt.claim.sub')::uuid $$;
 insert into auth.users values ('${a}'),('${b}');
 `)
    for (const f of readdirSync('supabase/migrations').sort())
      await pg.exec(readFileSync('supabase/migrations/' + f, 'utf8'))
    for (const id of [a, b]) {
      await pg.exec(`set role authenticated;
 set request.jwt.claim.sub='${id}';
 insert into profiles values('${id}','Test','student','beginner','exam','{anatomy}',20,'nl');
 insert into study_sessions(user_id,minutes,subject) values('${id}',20,'anatomy');
 insert into storage.objects values('${id}.webp','avatars');`)
    }
    for (const table of ['profiles', 'study_sessions', 'storage.objects']) {
      assert.equal((await pg.query('select * from ' + table)).rows.length, 1)
    }
    assert.equal((await pg.query(`update profiles set minutes=30 where id='${a}'`)).affectedRows, 0)
    assert.equal(
      (await pg.query(`delete from study_sessions where user_id='${a}'`)).affectedRows,
      0,
    )
    await assert.rejects(
      pg.exec(`insert into study_sessions(user_id,minutes,subject) values('${a}',10,'endo')`),
      /row-level security/,
    )
    await assert.rejects(
      pg.exec(`insert into storage.objects values('${a}.webp','avatars')`),
      /row-level security/,
    )
    await assert.rejects(pg.exec(`update profiles set minutes=999`), /check constraint/)
    await pg.exec('set role anon')
    await assert.rejects(pg.exec('select * from profiles'), /permission denied/)
  } finally {
    await pg.close()
  }
})
