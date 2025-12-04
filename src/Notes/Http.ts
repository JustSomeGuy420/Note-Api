import { HttpApiBuilder } from "@effect/platform"
import { NotesApi } from "./Api.js"
import { Effect, Layer } from "effect"
import { NotesRepo } from "./Repo.js"

const NotesApiLive = HttpApiBuilder.group(NotesApi, "notes", (handlers) =>
    Effect.gen(function* () {
        const todos = yield* NotesRepo
        return handlers
        .handle("getAllNotes", () => todos.getAll)
        .handle("getNoteById", ({ path: { id } }) => todos.getById(id))
        .handle("createNote", ({ payload: { title, content } }) => todos.create(title, content))
        .handle("updateNote", ({ path: { id }, payload: { title, content } }) => todos.update(id, title, content))
        .handle("deleteNote", ({ path: { id } }) => todos.remove(id))
    })
)

export const ApiLive = HttpApiBuilder.api(NotesApi).pipe(
    Layer.provide(NotesApiLive)
)