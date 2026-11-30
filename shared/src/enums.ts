export enum ResponseStatus {
    SUCCES = "success",
    ERROR = "error",
}

export enum ResponseMessage {
    GENERAL_OK = "Всё ок",
    UNKNOWN_ERROR = "Возникла неизвестная ошибка",
    GET_DATA_OK = "Записи успешно получены",
    GET_DATA_ERROR = "Ошибка получения записей",
    ADD_DATA_OK = "Запись добавлена",
    ADD_DATA_ERROR = "Ошибка при добавлении записи",
    ADD_DATA_ERROR_SAME_ID = "Нельзя добавить элемент с id уже существующим в базе.",
    ADD_NO_SUCH_SELECTED = "Не найдено записи с таким id в списке выбранных записей",
    ADD_SELECTED_GENERAL_ERROR = "Ошибка при попытке убрать запись из списка выбранных",
}

export enum EndPoints {
    LIST_GET = "/list/get",
    LIST_ADD = "/list/add",
    SELECTED_GET = "/selected/get",
    SELECTED_ADD = "/selected/add",
    SELECTED_REMOVE = "/selected/remove",
    SELECTED_CHANGE = "/selected/change",
}

export enum ChangeOrderPositions {
    BELOW = "below",
    ABOVE = "above",
}
