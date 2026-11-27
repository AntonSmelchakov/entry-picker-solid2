import {
    action,
    createContext,
    createSignal,
    createStore,
    ParentProps,
} from "solid-js";
import {
    ResponseStatus,
    type DataShape,
    type QueryOptions,
    type SelectedDataShape,
} from "@entry-picker/shared";
import connector from "../data/connector";

type SelectedItemsValue = ReturnType<typeof selectedItems>;

function selectedItems() {
    const [filter, setFilter] = createSignal("");
    const [querySettings, setQuerySettings] = createStore<QueryOptions>({
        offset: 0,
        amount: 20,
    });
    const [items, setItems] = createStore<SelectedDataShape[]>(async () => {
        const response = await connector.getSelectedData({
            offset: 0,
            amount: querySettings.amount,
            filter: filter(),
        });

        return response.entries;
    }, []);

    const add = action(async function* (entry: DataShape) {
        let order = 0;
        for (const item of items) {
            if (item.order > order) {
                order = item.order;
            }
        }
        const newSelectedObject: SelectedDataShape = {
            entryId: entry.id,
            order: ++order,
        };
        const attempt = await connector.addSelectedData(newSelectedObject);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
                draft.push(...attempt.entries);
            });
    });

    const remove = action(async function* (id: string) {
        const attempt = await connector.removeSelectedData(id);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
                return draft.filter((item) => item.entryId !== id);
            });
    });

    const changeOrder = action(async function* (changedEntry: SelectedDataShape){
      const attempt = await connector.changeSelectedData(changedEntry);
      yield;
      if (attempt.status === ResponseStatus.SUCCES)
        setItems((draft) => {
            const index = draft.findIndex((item) => item.entryId === changedEntry.entryId);
            draft[index].order = changedEntry.order;
        });
    })

    return { items, add, remove, changeOrder };
}

export const SelectedItemsContext = createContext<SelectedItemsValue>();

export function SelectedItemsProvider(props: ParentProps) {
    return (
        <SelectedItemsContext value={selectedItems()}>
            {props.children}
        </SelectedItemsContext>
    );
}
