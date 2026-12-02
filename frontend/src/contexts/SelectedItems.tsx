import {
    action,
    createContext,
    createSignal,
    createStore,
    ParentProps,
    useContext,
} from "solid-js";
import {
    ChangeOrderPayload,
    ResponseStatus,
    type DataShape,
    type QueryOptions,
    type SelectedDataShape,
} from "@entry-picker/shared";
import connector from "../data/connector";
import { ErrorsContext } from "./Errors";

type SelectedItemsValue = ReturnType<typeof selectedItems>;

function selectedItems() {
    const errors = useContext(ErrorsContext)
    const [querySettings, setQuerySettings] = createStore<QueryOptions>({
        offset: 0,
        amount: 20,
        filter: '',
    });
    const [items, setItems] = createStore<Record<string,SelectedDataShape>>(async () => {
        const response = await connector.getSelectedData({
            offset: 0,
            amount: querySettings.amount,
            filter: querySettings.filter,
        });
        const items: Record<string,SelectedDataShape> = {};
        for (const item of response.entries) items[item.entryId] = item;
        return items;
    }, {});

    async function getNewPageOfData() {
        setQuerySettings((draft) => {
            draft.offset += draft.amount;
        });
        const newEntries = await connector.getSelectedData({
            offset: querySettings.offset + querySettings.amount,
            amount: querySettings.amount,
            filter: querySettings.filter,
        });
        if (newEntries.status === ResponseStatus.ERROR) {
            errors.setError(newEntries.message);
            return;
        }
        const entries = newEntries.entries;
        if (!entries) return;
        setItems((draft) => {
          for (const item of entries){
            draft[item.entryId] = item;

          }
        });
        return entries;
    }

    const add = action(async function* (entry: DataShape) {
        const attempt = await connector.addSelectedData(entry);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
              for (const entry of attempt.entries){

                draft[entry.entryId] = entry;
              }
            });
            else errors.setError(attempt.message);
    });

    const remove = action(async function* (id: string) {
        const attempt = await connector.removeSelectedData(id);
        yield;
        if (attempt.status === ResponseStatus.SUCCES)
            setItems((draft) => {
                delete draft[id];
            });
            else errors.setError(attempt.message);
    });

    const changeOrder = action(async function* (changedEntry: ChangeOrderPayload){
      const attempt = await connector.changeSelectedData(changedEntry);
      yield;
      if (attempt.status === ResponseStatus.SUCCES)
        setItems((draft) => {
            for( const item of attempt.entries)
            draft[item.entryId].order = item.order;
        });
        else errors.setError(attempt.message);
    })

    return { items, add, remove, changeOrder , setQuerySettings, getNewPageOfData };
}

export const SelectedItemsContext = createContext<SelectedItemsValue>();

export function SelectedItemsProvider(props: ParentProps) {
    return (
        <SelectedItemsContext value={selectedItems()}>
            {props.children}
        </SelectedItemsContext>
    );
}
