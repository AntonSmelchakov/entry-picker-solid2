export interface QueryOptions {
    amount: number;
    offset: number;
}

export interface DataShape {
    id: string;
}

export enum ResponseStatus {
    SUCCES = "succes",
    ERROR = "error",
}
