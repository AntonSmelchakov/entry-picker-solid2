import { createContext, createSignal, createStore, ParentProps } from "solid-js";
import { DataShape } from "../types/general";

type SelectedItemsValue = ReturnType<typeof selectedItems>;

function selectedItems() {
  const [items, setItems] = createStore<DataShape[]>([]);
  // const add = (item: DataShape) => setItems((draft) => {draft.push(item)});
  return { items, setItems };
}

export const SelectedItemsContext = createContext<SelectedItemsValue>();

export function SelectedItemsProvider(props: ParentProps) {
  return <SelectedItemsContext value={selectedItems()}>{props.children}</SelectedItemsContext>;
}
