import {
    createContext,
    createSignal,
    createStore,
    ParentProps,
} from "solid-js";
import type { DataShape, SelectedDataShape } from "@entry-picker/shared";

type SelectedItemsValue = ReturnType<typeof selectedItems>;

function selectedItems() {
    const [items, setItems] = createStore<SelectedDataShape[]>([]);
    const add = (entry: DataShape) =>
        setItems((draft) => {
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
            draft.push(newSelectedObject);
        });
    const remove = (entry: DataShape) =>
        setItems((draft) => {
            draft.filter((item) => item.entryId !== entry.id);
        });
    const changeOrder = (id: string, newOrderVal: number) => {
      setItems((draft) => {
          const index = draft.findIndex((item) => item.entryId === id);
          draft[index].order = newOrderVal;
      });
    }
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
