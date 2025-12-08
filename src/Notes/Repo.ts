import { Note, NoteId, NoteNotFound } from "./Note.js"
import { Effect } from "effect"
import { Database } from "../Database.js"

/**
 * DB Row type for notes
 */
interface NoteRow {
  id: number
  title: string
  content: string
}

/**
 * Notes Repository (SQLite implementation)
 */
export class NotesRepo extends Effect.Service<NotesRepo>()("api/NotesRepo", {
  effect: Effect.gen(function* () {
    const db = yield* Database

    // -------------------------------
    // GET ALL
    // -------------------------------
    const getAll = db
      .query<NoteRow>("SELECT id, title, content FROM notes")
      .pipe(
        Effect.map(rows =>
          rows.map(row =>
            new Note({
              id: NoteId.make(row.id),
              title: row.title,
              content: row.content
            })
          )
        )
      )

    // -------------------------------
    // GET BY ID
    // -------------------------------
    function getById(id: NoteId): Effect.Effect<Note, NoteNotFound> {
        return db
            .query<NoteRow>(
            "SELECT id, title, content FROM notes WHERE id = ? LIMIT 1",
            [id]
            )
            .pipe(
            Effect.flatMap(rows => {
                if (rows.length === 0) {
                return Effect.fail(new NoteNotFound({ id }))
                }

                // Safe: row is guaranteed to exist here
                const row = rows.at(0)!;

                return Effect.succeed(
                new Note({
                    id: NoteId.make(row.id),
                    title: row.title,
                    content: row.content
                })
                )
            })
            )
        }


    // -------------------------------
    // CREATE
    // -------------------------------
    function create(
      title: string,
      content: string
    ): Effect.Effect<Note> {
      return db
        .execute(
          "INSERT INTO notes (title, content) VALUES (?, ?)",
          [title, content]
        )
        .pipe(
          Effect.flatMap(result =>
            Effect.succeed(new Note({
            id: NoteId.make(result.lastInsertRowId!),
            title,
            content
            }))
          )
        )
    }

    // -------------------------------
    // UPDATE
    // -------------------------------
    function update(
      id: NoteId,
      payload: Partial<{ title: string; content: string }>
    ): Effect.Effect<Note, NoteNotFound> {
      return getById(id).pipe(
        Effect.flatMap(old => {
          const newTitle = payload.title ?? old.title
          const newContent = payload.content ?? old.content

          return db
            .execute(
              "UPDATE notes SET title = ?, content = ? WHERE id = ?",
              [newTitle, newContent, id]
            )
            .pipe(
              Effect.map(
                () =>
                  new Note({
                    id,
                    title: newTitle,
                    content: newContent
                  })
              )
            )
        })
      )
    }

    // -------------------------------
    // DELETE
    // -------------------------------
    function remove(id: NoteId): Effect.Effect<void, NoteNotFound> {
      return getById(id).pipe(
        Effect.flatMap(() =>
          db.execute("DELETE FROM notes WHERE id = ?", [id]).pipe(
            Effect.asVoid
          )
        )
      )
    }

    return {
      getAll,
      getById,
      create,
      update,
      remove
    } as const
  })
}) {}
