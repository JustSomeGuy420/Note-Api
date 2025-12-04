import { Schema } from "effect"

export const NoteId = Schema.Number.pipe(Schema.brand("NoteId"))
export type NoteId = typeof NoteId.Type

export const NoteIdFromString = Schema.NumberFromString.pipe(
    Schema.compose(NoteId)
)

export class Note extends Schema.Class<Note>("Note")({
    id: NoteId,
    title: Schema.NonEmptyTrimmedString,
    content: Schema.NonEmptyTrimmedString,
    // createdAt: Schema.DateTimeUtc,
    // updatedAt: Schema.DateTimeUtc
}) {}

export class NoteNotFound extends Schema.TaggedError<NoteNotFound>()("NoteNotFound", {
    id: Schema.Number
}) {}