/**
 * Unit test for the migration runner's idempotency. Uses an in-memory mock that
 * emulates the better-sqlite3 pragma/transaction/exec surface, so the runner's
 * logic is verified without the native binding. Run: node tests/unit/migrations.test.mjs
 */
import assert from 'node:assert/strict';
import { runMigrations } from '../../src/main/database/migrations/index.js';

function createMockDb() {
  let userVersion = 0;
  const execCalls = [];
  return {
    pragma(query) {
      if (query === 'user_version') return userVersion;
      const match = /user_version\s*=\s*(\d+)/.exec(query);
      if (match) userVersion = Number(match[1]);
      return undefined;
    },
    transaction(fn) {
      return (...args) => fn(...args);
    },
    exec(sql) {
      execCalls.push(sql);
    },
    get execCount() {
      return execCalls.length;
    },
  };
}

const db = createMockDb();

const firstVersion = runMigrations(db);
assert.equal(firstVersion, 2, 'first run applies 001 then 002');
assert.equal(db.execCount, 3, 'first run runs the schema once plus two ALTERs');

const secondVersion = runMigrations(db);
assert.equal(secondVersion, 2, 'version stays at 2 after re-run');
assert.equal(db.execCount, 3, 're-run must not re-execute any migration');

console.log('PASS migrations idempotency: version=2, migrations ran exactly once across two runs');
