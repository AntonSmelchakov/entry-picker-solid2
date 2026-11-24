export interface QueryOptions {
    amount: number;
    offset: number;
}

export interface DataShape {
    id: string;
}

export interface SelectedDataShape {
    entryId: string;
    order: number;
}

export enum ResponseStatus {
    SUCCES = "succes",
    ERROR = "error",
}
