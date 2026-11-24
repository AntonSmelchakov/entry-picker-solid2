import { createContext, createSignal, createStore, ParentProps } from "solid-js";
import { DataShape, SelectedDataShape } from "../types/general";

type SelectedItemsValue = ReturnType<typeof selectedItems>;

function selectedItems() {
  const [items, setItems] = createStore<SelectedDataShape[]>([]);
  const add = (entry: DataShape) => setItems((draft) => {
    let order = 0;
    for (const item of items) {
      if (item.order > order) {
        order = item.order;
      }
    }
    const newSelectedObject:SelectedDataShape = {
      entryId: entry.id,
      order: ++order,
    }
    draft.push(newSelectedObject)
  });
   const remove = (entry: DataShape) => setItems((draft) => {draft.filter((item) => item.entryId !== entry.id)});
  return { items, add, remove };
}

export const SelectedItemsContext = createContext<SelectedItemsValue>();

export function SelectedItemsProvider(props: ParentProps) {
  return <SelectedItemsContext value={selectedItems()}>{props.children}</SelectedItemsContext>;
}
