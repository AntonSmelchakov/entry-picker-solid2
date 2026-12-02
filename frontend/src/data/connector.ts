import type {
    QueryOptions,
    DataShape,
    BackendResponse,
    SelectedDataShape,
    BackendSelectedResponse,
    ChangeOrderPayload,
} from "@entry-picker/shared";
import {
    BackendResponseSchema,
    ResponseStatus,
    EndPoints,
    BackendSelectedResponseSchema,
    ZodObject,
} from "@entry-picker/shared";
import { AnyMatchProps } from "solid-js";

enum ResponseMessage {
    GET_DATA_OK = "Записи успешно получены",
    GET_DATA_ERROR = "Ошибка получения записей",
    ADD_DATA_OK = "Запись добавлена",
    ADD_DATA_ERROR = "Ошибка при добавлении записи",
    ADD_DATA_ERROR_SAME_ID = "Нельзя добавить элемент с id уже существующим в базе.",
    UNKNOWN_ERROR = "Неизвестная ошибка",
}

export default class connector {
    private static async fetchRequest<T>(
        endpoint: EndPoints,
        method: "GET" | "POST" | "PATCH",
        body: object,
        validationShema: ZodObject,
    ): Promise<T> {
        let responseData: any;
        let host = "http://localhost:3005";
        host = "";
        const request = new Request(`${host}${endpoint}`, {
            method: method,
            body: JSON.stringify(body),
            headers: {
                "Content-Type": "application/json",
            },
        });
        try {
            const response = await fetch(request);
            if (!response.ok)
                throw new Error(`${response.status} \n ${response.statusText}`);
            responseData = validationShema.parse(await response.json());
        } catch (error) {
            responseData = {
                status: ResponseStatus.ERROR,
                message:
                    error instanceof Error ?
                        error.message
                    :   ResponseMessage.UNKNOWN_ERROR,
                entries: [],
            };
        }
        return responseData;
    }

    public static async getData(
        options: QueryOptions & { filter: string },
    ): Promise<BackendResponse> {
        return await this.fetchRequest<Promise<BackendResponse>>(
            EndPoints.LIST_GET,
            "POST",
            options,
            BackendResponseSchema,
        );
    }

    public static async addData(newData: DataShape): Promise<BackendResponse> {
        return await this.fetchRequest(
            EndPoints.LIST_ADD,
            "POST",
            newData,
            BackendResponseSchema,
        );
    }

    public static async getSelectedData(
        options: QueryOptions & { filter: string },
    ): Promise<BackendSelectedResponse> {
        return await this.fetchRequest(
            EndPoints.SELECTED_GET,
            "POST",
            options,
            BackendSelectedResponseSchema,
        );
    }

    public static async addSelectedData(
        newData: DataShape,
    ): Promise<BackendSelectedResponse> {
        return await this.fetchRequest(
            EndPoints.SELECTED_ADD,
            "POST",
            newData,
            BackendSelectedResponseSchema,
        );
    }

    public static async removeSelectedData(
        id: string,
    ): Promise<BackendSelectedResponse> {
        return await this.fetchRequest(
            EndPoints.SELECTED_REMOVE,
            "POST",
            { id: id },
            BackendSelectedResponseSchema,
        );
    }

    public static async changeSelectedData(
        changedEntry: ChangeOrderPayload,
    ): Promise<BackendSelectedResponse> {
        return await this.fetchRequest(
            EndPoints.SELECTED_CHANGE,
            "POST",
            changedEntry,
            BackendSelectedResponseSchema,
        );
    }
}
