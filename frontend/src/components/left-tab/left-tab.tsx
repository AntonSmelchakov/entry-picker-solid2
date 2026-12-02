import {
    createMemo,
    createProjection,
    createSignal,
    createStore,
    For,
    onFlush,
    onSettled,
} from "solid-js";
import connector from "../../data/connector";
import css from "./left-tab.module.css";
import type { DataShape, QueryOptions } from "@entry-picker/shared";
import { ResponseStatus } from "@entry-picker/shared";
import { Show } from "solid-js";
import { useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import { untrack } from "solid-js";
import List, { onScrollFactory } from "../list/List";
import { Component } from "solid-js";
import { ErrorsContext } from "../../contexts/Errors";

export default function LeftTab() {
    const selectedItems = useContext(SelectedItemsContext);
    const error = useContext(ErrorsContext);

    const [querySettings, setQuerySettings] = createStore<QueryOptions>({
        offset: 0,
        amount: 20,
        filter: "",
    });

    const [lEntries, setLEntries] = createStore<DataShape[]>(async () => {
        const response = await connector.getData({
            offset: 0,
            amount: querySettings.amount,
            filter: querySettings.filter,
        });

        return response.entries;
    }, []);

    const addedItems: string[] = [];

    async function handleEntryPress(entry: DataShape) {
        if (!selectedItems.items[entry.id]) selectedItems.add(entry);
        else selectedItems.remove(entry.id);
    }

    const highligntedEntries = createProjection<Record<string, boolean>>(
        (draft) => {
            for (const key of Object.keys(draft)) delete draft[key];
            for (const item of Object.keys(selectedItems.items))
                draft[item] = true;
        },
        {},
    );

    const addNewEntry = async (id: string) => {
        const response = await connector.addData({id: id});
        if (response.status === ResponseStatus.ERROR) {
            error.setError(response.message);
            return;
        }
        const entries = response.entries;
        if (!entries) {
            error.setError("В ответе отсутствуют записи");
            return;
        }
        setLEntries((draft) => {
            draft.push(...entries);
        });
        for (const item of entries){
        addedItems.push(item.id);
        }
    };

    async function getNewPageOfData() {
        setQuerySettings((draft) => {
            draft.offset += draft.amount;
        });
        const newEntries = await connector.getData({
            offset: querySettings.offset + querySettings.amount,
            amount: querySettings.amount,
            filter: querySettings.filter,
        });
        if (newEntries.status === ResponseStatus.ERROR) {
            error.setError(newEntries.message);
            return;
        }
        const entries = newEntries.entries.filter(item => !addedItems.includes(item.id));
        if (!entries) return;
        setLEntries((draft) => {
            draft.push(...entries);
        });
        return entries;
    }

    const EntryRow: Component<{ item: DataShape }> = (props) => (
        <span>{props.item.id}</span>
    );

    return (
        <List<DataShape>
            list={{ name: "Записи", item: EntryRow }}
            items={{
                get: lEntries,
                getNewPage: getNewPageOfData,
                add: addNewEntry,
                onClick: (entry) => handleEntryPress(entry),
                isHighlighted: (item) => highligntedEntries[item.id] === true,
                getKey: (item) => item.id,
            }}
            querySettings={{set: setQuerySettings }}
        />
    );
}
