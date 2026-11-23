export interface QueryOptions {
    amount: number;
    offset: number;
    filter: string;
}

export interface DataShape {
    id: string;
}

export enum ResponseStatus {
    SUCCES = "succes",
    ERROR = "error",
}
