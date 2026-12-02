import {
    ChangeOrderPositions,
    ResponseMessage,
    ResponseStatus,
    type ChangeOrderPayload,
    type DataShape,
    type SelectedDataShape,
} from "@entry-picker/shared";

export default class EntryData {
    private data: Map<string, DataShape>;
    private selectedData: Map<string, SelectedDataShape>;
    private highestOrder: number = 0;

    constructor() {
        this.data = new Map();
        for (let i = 0; i < 100; i++) {
            const id = `element-${i}`;
            this.data.set(id, {
                id: id,
            });
        }
        this.selectedData = new Map();
    }

    public async getData(offset: number, limit: number, filter: string) {
        const result = [];
        let index = 0;
        for (const [key, item] of this.data) {
            let isSkip = false;
            if (filter && !item.id.includes(filter)) isSkip = true;
            if (index < offset || index >= offset + limit) isSkip = true;
            index += 1;
            if (isSkip) continue;
            result.push(item);
        }

        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GET_DATA_OK,
            entries: result,
        };
    }

    public async addData(newData: DataShape) {
        if (this.data.has(newData.id))
            throw new Error(ResponseMessage.ADD_DATA_ERROR_SAME_ID);
        this.data.set(newData.id, newData);
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.ADD_DATA_OK,
            entries: [newData],
        };
    }

    public async getSelectedData(
        offset: number,
        limit: number,
        filter: string,
    ) {
        const filtered =
            filter ?
                this.selectedData
                    .values()
                    .filter((item) => item.entryId.includes(filter))
            :   this.selectedData.values();
        const newEntries = [...filtered].slice(offset, offset + limit);

        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GET_DATA_OK,
            entries: newEntries,
        };
    }

    public async addSelectedData(newData: DataShape) {
        if (this.selectedData.has(newData.id))
            throw new Error(ResponseMessage.ADD_DATA_ERROR_SAME_ID);
        const newSelectedData = {
            entryId: newData.id,
            order: ++this.highestOrder,
        };
        this.selectedData.set(newData.id, newSelectedData);
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.ADD_DATA_OK,
            entries: [newSelectedData],
        };
    }

    public async removeSelectedData(id: string) {
        const entry = this.selectedData.get(id);
        if (!entry) throw new Error(ResponseMessage.ADD_NO_SUCH_SELECTED);
        this.selectedData.delete(id);
        if (entry.order === this.highestOrder) --this.highestOrder;
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GENERAL_OK,
            entries: [],
        };
    }

    public async changeSelectedData(newData: ChangeOrderPayload) {
        const entry = this.selectedData.get(newData.entryId);
        if (!entry) throw new Error(ResponseMessage.ADD_NO_SUCH_SELECTED);
        const target = newData.targetOrder;
        const down = newData.targetOrder > entry.order;
        const above = newData.position === ChangeOrderPositions.ABOVE;
        const from = entry.order;
        let to = target;
        if (!above) to += 1;
        if (down) to -= 1;
        let newOrdersArr: SelectedDataShape[] = [];
        for (const item of this.selectedData) {
            const order = item[1].order;
            let newOrder: number | undefined;
            if (down && from < order && order <= to) newOrder = order - 1;
            if (!down && to <= order && order < from) newOrder = order + 1;
            if (newOrder) {
                const newItem: SelectedDataShape = {
                    entryId: item[1].entryId,
                    order: newOrder,
                };
                newOrdersArr.push(newItem);
            }
        }
        newOrdersArr.push({ entryId: newData.entryId, order: to });
        for (const item of newOrdersArr) {
            const entry = this.selectedData.get(item.entryId);
            if (!entry) throw new Error(ResponseMessage.ADD_NO_SUCH_SELECTED);
            entry.order = item.order;
        }
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GENERAL_OK,
            entries: newOrdersArr,
        };
    }
}
