import { HttpApiGroup, HttpApiEndpoint, HttpApi } from "@effect/platform";
import { Schema } from "effect";
import { Note, NoteIdFromString, NoteNotFound } from "./Note.js"

export class NotesApiGroup extends HttpApiGroup.make("notes")
.add(
    HttpApiEndpoint.get("getAllNotes", "/notes")
    .addSuccess(Schema.Array(Note))
)
.add(
    HttpApiEndpoint.get("getNoteById", "/notes/:id")
    .setPath(Schema.Struct({ id: NoteIdFromString }))
    .addSuccess(Note)
    .addError(NoteNotFound, { status: 404 })
)
.add(
    HttpApiEndpoint.post("createNote", "/notes")
    .setPayload(Schema.Struct({
        title: Schema.NonEmptyTrimmedString,
        content: Schema.NonEmptyTrimmedString
    }))
    .addSuccess(Note)
    .addError(NoteNotFound, { status: 404 })
)
.add(
    HttpApiEndpoint.patch("updateNote", "/notes/:id")
    .setPath(Schema.Struct({ id: NoteIdFromString }))
    .setPayload(Schema.partialWith(Schema.Struct({
        title: Schema.NonEmptyTrimmedString,
        content: Schema.NonEmptyTrimmedString
    }), { exact: true }))
    .addSuccess(Note)
    .addError(NoteNotFound, { status: 404 })
)
.add(
    HttpApiEndpoint.del("deleteNote", "/notes/:id")
    .setPath(Schema.Struct({ id: NoteIdFromString }))
    .addSuccess(Schema.Void)
    .addError(NoteNotFound, { status: 404 })
)
{}

export class NotesApi extends HttpApi.make("api").add(NotesApiGroup) {}