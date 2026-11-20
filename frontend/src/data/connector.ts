import type { QueryOptions, DataShape } from "../types/general";
import { ResponseStatus } from "../types/general";

enum ResponseMessage {
    GET_DATA_OK = "Записи успешно получены",
    GET_DATA_ERROR = "Ошибка получения записей",
    ADD_DATA_OK = "Запись добавлена",
    ADD_DATA_ERROR = "Ошибка при добавлении записи",
}

interface BackendResponse {
    status: ResponseStatus;
    message: string;
    entries?: DataShape[];
}

const data: DataShape[] = [];
for (let i = 0; i < 100; i++) {
    data.push({
        id: `element-${i}`,
    });
}

export async function getData(options: QueryOptions): Promise<BackendResponse> {
    const amount = options.amount || 20;
    const offset = options.offset || 0;

    return {
        status: ResponseStatus.SUCCES,
        message: ResponseMessage.GET_DATA_OK,
        entries: data.slice(offset, offset + amount),
    };
}

export async function addData(newData: DataShape): Promise<BackendResponse> {
    if (data.find((item) => item.id === newData.id))
        return {
            status: ResponseStatus.ERROR,
            message: ResponseMessage.ADD_DATA_ERROR,
            entries: [newData],
        };
    data.push(newData);
    return {
        status: ResponseStatus.SUCCES,
        message: ResponseMessage.GET_DATA_OK,
        entries: [newData],
    };
}
