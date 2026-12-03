import express, { type Express, type Request, type Response } from "express";
import type { DataShape } from "@entry-picker/shared";
import {
    ResponseStatus,
    ResponseMessage,
    EndPoints,
} from "@entry-picker/shared";
import cors from "cors";
import EntryData from "./entryData.ts";
import { resolve } from "path";

const app: Express = express();
const port = 3005;

const operationTypes = {
    add: [EndPoints.LIST_ADD],
};

const entryData = new EntryData();
const queue: Map<string, { req: Request; res: Response }> = new Map();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.post(EndPoints.LIST_GET, async (req: Request, res: Response) => {
    const queueId = EndPoints.LIST_GET;
    // if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

app.post(EndPoints.LIST_ADD, async (req: Request, res: Response) => {
    const queueId = `${EndPoints.LIST_ADD}-${req.body.id}`;
    if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

app.post(EndPoints.SELECTED_GET, async (req: Request, res: Response) => {
    const queueId = EndPoints.SELECTED_GET;
    // if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

app.post(EndPoints.SELECTED_ADD, async (req: Request, res: Response) => {
    const queueId = `${EndPoints.SELECTED_ADD}-${req.body.entryId}`;
    if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

app.post(EndPoints.SELECTED_REMOVE, async (req: Request, res: Response) => {
    const queueId = `${EndPoints.SELECTED_REMOVE}-${req.body.id}`;
    if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

app.post(EndPoints.SELECTED_CHANGE, async (req: Request, res: Response) => {
    const queueId = `${EndPoints.SELECTED_CHANGE}-${req.body.entryId}`;
    if (queue.has(queueId)) return;
    queue.set(queueId, { req, res });
});

if (process.env.FRONTEND_DIR) {
    app.use(express.static(resolve(process.env.FRONTEND_DIR)));
}

app.listen(port, "0.0.0.0", () => {
    console.log(`Example app listening on port ${port}`);
});

setInterval(() => {
    for (const [key, item] of queue) {
        if (key.includes(EndPoints.LIST_ADD)) {
            addEntry(item.req, item.res);
            queue.delete(key);
        }
    }
}, 10000);

setInterval(() => {
    for (const [key, item] of queue) {
        if (key.includes(EndPoints.LIST_GET)) {
            getEntries(item.req, item.res);
            queue.delete(key);
        } else if (key.includes(EndPoints.SELECTED_GET)) {
            getSelected(item.req, item.res);
            queue.delete(key);
        } else if (key.includes(EndPoints.SELECTED_ADD)) {
            addSelected(item.req, item.res);
            queue.delete(key);
        } else if (key.includes(EndPoints.SELECTED_REMOVE)) {
            removeSelected(item.req, item.res);
            queue.delete(key);
        } else if (key.includes(EndPoints.SELECTED_CHANGE)) {
            changeSelected(item.req, item.res);
            queue.delete(key);
        }
    }
}, 1000);

async function changeSelected(req: Request, res: Response) {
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
}

async function getEntries(req: Request, res: Response) {
    const body = req.body;
    const limit = body.limit || 20;
    const offset = body.offset || 0;
    const filter = body.filter || "";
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
}

async function addEntry(req: Request, res: Response) {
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
}

async function getSelected(req: Request, res: Response) {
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
}

async function addSelected(req: Request, res: Response) {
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
}

async function removeSelected(req: Request, res: Response) {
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
}
