import express, { type Express, type Request, type Response } from "express";

const app: Express = express();
const port = 3005;

// class EntryData{
//   private data:
//
// }

app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
