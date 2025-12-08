import { Effect } from "effect"
import DatabaseDriver from "better-sqlite3"

export class Database extends Effect.Service<Database>()("api/Database", {
  effect: Effect.gen(function* () {
    const db = new DatabaseDriver("db.sqlite")
    db.pragma("foreign_keys = ON")

    db.prepare(`
      CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL
      )
    `).run()

    function execute(sql: string, params: unknown[] = []) {
      return Effect.sync(() => {
        const stmt = db.prepare(sql)
        const result = stmt.run(params)
        return {
          changes: result.changes,
          lastInsertRowId: result.lastInsertRowid as number | undefined
        }
      })
    }

    //  👇 FIX: generic row type, default = any
    function query<T = any>(sql: string, params: unknown[] = []) {
      return Effect.sync(() => {
        const stmt = db.prepare(sql)
        return stmt.all(params) as T[]
      })
    }

    return { execute, query } as const
  })
}) {}
