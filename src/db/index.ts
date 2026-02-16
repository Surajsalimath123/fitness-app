import * as SQLite from 'expo-sqlite';
import { createTablesSql, DATABASE_NAME, SCHEMA_VERSION } from '@/db/schema';

let db: SQLite.SQLiteDatabase | null = null;

export const getDB = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }

  db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  return db;
};

const getUserVersion = async (db: SQLite.SQLiteDatabase) => {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;'
  );

  return result?.user_version ?? 0;
};

export const migrateDbIfNeeded = async (db: SQLite.SQLiteDatabase) => {
  const currentVersion = await getUserVersion(db);

  if (currentVersion >= SCHEMA_VERSION) {
    return;
  }

  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('BEGIN;');

  try {
    for (const statement of createTablesSql) {
      await db.execAsync(statement);
    }

    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
};
