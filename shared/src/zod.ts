import * as z from "zod";
import { ChangeOrderPositions, ResponseStatus } from "./enums.js";

const DataShapeSchema = z.object({
    id: z.string(),
});

export type DataShape = z.infer<typeof DataShapeSchema>;

const SelectedDataShapeSchema = z.object({
    entryId: z.string(),
    order: z.number(),
});

export type SelectedDataShape = z.infer<typeof SelectedDataShapeSchema>;

export const BackendResponseSchema = z.object({
    status: z.enum(ResponseStatus),
    message: z.string(),
    entries: z.array(DataShapeSchema),
});

export type BackendResponse = z.infer<typeof BackendResponseSchema>;

export const BackendSelectedResponseSchema = z.object({
    status: z.enum(ResponseStatus),
    message: z.string(),
    entries: z.array(SelectedDataShapeSchema),
});

export type BackendSelectedResponse = z.infer<
    typeof BackendSelectedResponseSchema
>;

export const ChangeOrderPayloadShema = z.object({
    entryId: z.string(),
    targetOrder: z.number(),
    position: z.enum(ChangeOrderPositions),
});

export type ChangeOrderPayload = z.infer<typeof ChangeOrderPayloadShema>;
