import {
    ResponseMessage,
    ResponseStatus,
    type DataShape,
    type SelectedDataShape,
} from "@entry-picker/shared";

export default class EntryData {
    private data: Map<string, DataShape>;
    private selectedData: Map<string, SelectedDataShape>;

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
        const filtered =
            filter ?
                this.data.values().filter((item) => item.id.includes(filter))
            :   this.data.values();
        const newEntries = [...filtered].slice(offset, offset + limit);

        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GET_DATA_OK,
            entries: newEntries,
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

    public async addSelectedData(newData: SelectedDataShape) {
        if (this.selectedData.has(newData.entryId))
            throw new Error(ResponseMessage.ADD_DATA_ERROR_SAME_ID);
        this.selectedData.set(newData.entryId, newData);
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.ADD_DATA_OK,
            entries: [newData],
        };
    }

    public async removeSelectedData(id: string) {
        if (!this.selectedData.has(id))
            throw new Error(ResponseMessage.ADD_NO_SUCH_SELECTED);
        this.selectedData.delete(id);
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GENERAL_OK,
            entries: [],
        };
    }

    public async changeSelectedData(newData: SelectedDataShape) {
        const entry = this.selectedData.get(newData.entryId);
        if (!entry) throw new Error(ResponseMessage.ADD_NO_SUCH_SELECTED);
        entry.order = newData.order;
        return {
            status: ResponseStatus.SUCCES,
            message: ResponseMessage.GENERAL_OK,
            entries: [entry],
        };
    }
}
