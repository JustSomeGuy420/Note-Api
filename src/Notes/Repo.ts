import { Note, NoteId, NoteNotFound } from "./Note.js"
import { Effect, HashMap, Ref } from "effect"
import { Schema } from "effect"

export class NotesRepo extends Effect.Service<NotesRepo>()("api/NotesRepo", {
    effect: Effect.gen(function* () {
        const notes = yield* Ref.make(HashMap.empty<NoteId, Note>())

        const getAll = Ref.get(notes).pipe(
            Effect.map((notes) => Array.from(HashMap.values(notes)))
        )

        function getById(id: NoteId): Effect.Effect<Note, NoteNotFound> {
            return Ref.get(notes).pipe(
                Effect.flatMap(HashMap.get(id)),
                Effect.catchTag("NoSuchElementException", () => new NoteNotFound({ id }))
            )
        }

        function create(title: string, content: string): Effect.Effect<Note> {
            return Ref.modify(notes, (map) => {
                const id = NoteId.make(HashMap.reduce(map, -1, (max, note) => note.id > max ? note.id : max) + 1)
                const note = new Note({ id, title, content })
                return [note, HashMap.set(map, id, note)]
            })
        }

        function update(id: NoteId, payload: Partial<typeof Schema.Struct<{title: typeof Schema.NonEmptyTrimmedString; content: typeof Schema.NonEmptyTrimmedString;}>>): Effect.Effect<Note, NoteNotFound> {
            return getById(id).pipe(
                Effect.map((note) => new Note({ ...note, ...payload, id })),
                Effect.tap((note) => Ref.update(notes, HashMap.set(note.id, note)))
            )
        }

        function remove(id: NoteId): Effect.Effect<void, NoteNotFound> {
            return getById(id).pipe(
                Effect.flatMap((note) => Ref.update(notes, HashMap.remove(note.id)))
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