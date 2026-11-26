import type { QueryOptions, DataShape } from "@entry-picker/shared";
import { ResponseStatus } from "@entry-picker/shared";

enum ResponseMessage {
    GET_DATA_OK = "Записи успешно получены",
    GET_DATA_ERROR = "Ошибка получения записей",
    ADD_DATA_OK = "Запись добавлена",
    ADD_DATA_ERROR = "Ошибка при добавлении записи",
    ADD_DATA_ERROR_SAME_ID = "Нельзя добавить элемент с id уже существующим в базе.",
}

interface BackendResponse {
    status: ResponseStatus;
    message: string;
    entries?: DataShape[];
}

const data: DataShape[] = [];
for (let i = 0; i < 10000; i++) {
    data.push({
        id: `element-${i}`,
    });
}

export async function getData(
    options: QueryOptions & { filter: string },
): Promise<BackendResponse> {
    const amount = options.amount || 20;
    const offset = options.offset || 0;
    const newEntries = data
        .filter((item) => item.id.includes(options.filter))
        .slice(offset, offset + amount);

    return {
        status: ResponseStatus.SUCCES,
        message: ResponseMessage.GET_DATA_OK,
        entries: newEntries,
    };
}

export async function addData(newData: DataShape): Promise<BackendResponse> {
    if (data.find((item) => item.id === newData.id))
        return {
            status: ResponseStatus.ERROR,
            message: ResponseMessage.ADD_DATA_ERROR_SAME_ID,
            entries: [newData],
        };
    data.push(newData);
    return {
        status: ResponseStatus.SUCCES,
        message: ResponseMessage.ADD_DATA_OK,
        entries: [newData],
    };
}
