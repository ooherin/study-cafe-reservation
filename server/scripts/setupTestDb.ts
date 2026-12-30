// E2E 테스트용 DB를 매번 새로 만든다. 개발 DB를 지우지 않게 이름이 _test로 끝날 때만 실행한다.
import { readFile } from 'node:fs/promises';
import { Client } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL이 없습니다.');

const testUrl = new URL(connectionString);
const dbName = testUrl.pathname.slice(1);
if (!/^[a-z_]+_test$/.test(dbName)) {
  throw new Error(`테스트 DB 이름은 _test로 끝나야 합니다: ${dbName}`);
}

const run = async (url: URL, queries: string[]) => {
  const client = new Client({ connectionString: url.href });
  await client.connect();
  try {
    for (const query of queries) await client.query(query);
  } finally {
    await client.end();
  }
};

const readMigration = (name: string) => readFile(new URL(`../migrations/${name}`, import.meta.url), 'utf8');

const adminUrl = new URL(testUrl);
adminUrl.pathname = '/postgres';
await run(adminUrl, [`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`, `CREATE DATABASE ${dbName}`]);

// 002.seed.sql은 개발용 데이터라 제외. 마이그레이션을 추가하면 여기에도 추가한다.
await run(testUrl, [
  await readMigration('001.init.sql'),
  await readMigration('003.reservation_integrity.sql'),
  `INSERT INTO rooms (name, capacity) VALUES ('A룸', 4), ('B룸', 6), ('C룸', 8)`,
]);

console.log(`${dbName} 준비 완료`);
