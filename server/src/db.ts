import { Pool } from 'pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL이 없습니다. server/.env를 확인하세요.');
}

export const pool = new Pool({ connectionString });

// 유휴 연결이 끊겼을 때(예: DB 재시작) 서버 프로세스가 죽지 않게 한다
pool.on('error', (err) => {
  console.error('유휴 DB 연결 오류:', err);
});

pg.types.setTypeParser(1082, (value) => value)