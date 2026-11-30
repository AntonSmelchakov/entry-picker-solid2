import {
    action,
    createContext,
    createSignal,
    createStore,
    ParentProps,
} from "solid-js";
import {
    ChangeOrderPayload,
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
    const [items, setItems] = createStore<Record<string,SelectedDataShape>>(async () => {
        const response = await connector.getSelectedData({
            offset: 0,
            amount: querySettings.amount,
            filter: filter(),
        });
        const items: Record<string,SelectedDataShape> = {};
        for (const item of response.entries) items[item.entryId] = item;
        return items;
    }, {});

    const add = action(async function* (entry: DataShape) {
        const attempt = await connector.addSelectedData(entry);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
              for (const entry of attempt.entries){

                draft[entry.entryId] = entry;
              }
            });
    });

    const remove = action(async function* (id: string) {
        const attempt = await connector.removeSelectedData(id);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
                delete draft[id];
            });
    });

    const changeOrder = action(async function* (changedEntry: ChangeOrderPayload){
      const attempt = await connector.changeSelectedData(changedEntry);
      console.log(attempt);
      yield;
      if (attempt.status === ResponseStatus.SUCCES)
        setItems((draft) => {
            for( const item of attempt.entries)
            draft[item.entryId].order = item.order;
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
