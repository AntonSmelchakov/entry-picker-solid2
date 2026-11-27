import express, { type Express, type Request, type Response } from "express";
import type { DataShape } from "@entry-picker/shared";
import {
    ResponseStatus,
    ResponseMessage,
    EndPoints,
} from "@entry-picker/shared";
import cors from "cors";
import EntryData from "./entryData.ts";

const app: Express = express();
const port = 3005;

const entryData = new EntryData();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.post(EndPoints.LIST_GET, async (req: Request, res: Response) => {
    const body = req.body;
    const limit = body?.limit || 20;
    const offset = body?.offset || 0;
    const filter = body?.filter || "";
    let responseData;
    try {
        responseData = await entryData.getData(offset, limit, filter);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.GET_DATA_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.post(EndPoints.LIST_ADD, async (req: Request, res: Response) => {
    const body = req.body;
    const newEntry = body;
    let responseData;
    try {
        responseData = await entryData.addData(newEntry);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.ADD_DATA_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.post(EndPoints.SELECTED_GET, async (req: Request, res: Response) => {
    const body = req.body;
    const limit = body?.limit || 20;
    const offset = body?.offset || 0;
    const filter = body?.filter || "";
    let responseData;
    try {
        responseData = await entryData.getSelectedData(offset, limit, filter);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.GET_DATA_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.post(EndPoints.SELECTED_ADD, async (req: Request, res: Response) => {
    const body = req.body;
    const newEntry = body;
    let responseData;
    try {
        responseData = await entryData.addSelectedData(newEntry);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.ADD_DATA_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.post(EndPoints.SELECTED_REMOVE, async (req: Request, res: Response) => {
    const id = String(req.body.id);
    let responseData;
    try {
        responseData = await entryData.removeSelectedData(id);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.UNKNOWN_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.post(EndPoints.SELECTED_CHANGE, async (req: Request, res: Response) => {
    const changedEntry = req.body;
    let responseData;
    try {
        responseData = await entryData.changeSelectedData(changedEntry);
    } catch (error) {
        console.error(error);
        responseData = {
            status: ResponseStatus.ERROR,
            message:
                error instanceof Error ?
                    error.message
                :   ResponseMessage.UNKNOWN_ERROR,
            entries: [],
        };
    }
    res.send(responseData);
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
