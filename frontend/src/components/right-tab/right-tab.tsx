import { createMemo, createProjection, For, useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import css from "./right-tab.module.css";
import { createSignal } from "solid-js";
import { ChangeOrderPositions, SelectedDataShape } from "@entry-picker/shared";
import { createStore } from "solid-js";
import List from "../list/List";
import { Component } from "solid-js";

let movementHandler: (event: Event) => void;
let moveFrame: number | undefined;

function pointerMove(startX: number, startY: number) {
    movementHandler = (event: Event) => {
        if (!(event instanceof PointerEvent)) return;
        const element = event.currentTarget;
        if (!(element instanceof HTMLElement)) return;
        element.style.transform = `translate(
      ${event.clientX - startX}px,
     ${event.clientY - startY}px
    )`;
    };
    return movementHandler;
}

export default function RightTab() {
    const selectedItems = useContext(SelectedItemsContext);

    function changeOrderFunction(
        hoverdOver: Record<string, ChangeOrderPositions>,
        element: HTMLElement,
    ) {
        const replacedItem = selectedItems.items[Object.keys(hoverdOver)[0]];
        if (replacedItem) {
            const newOrder = hoverdOver[replacedItem.entryId] === "above";
            selectedItems.changeOrder({
                entryId: element.id,
                targetOrder: replacedItem.order,
                position: hoverdOver[replacedItem.entryId],
            });
        }
    }

    const arr = createProjection(() => Object.values(selectedItems.items), []);

    const EntryRow: Component<{ item: SelectedDataShape }> = (props) => (
        <span>{props.item.entryId}</span>
    );

    return (
        <List<SelectedDataShape>
            list={{ name: "ВыбранныеЗаписи", item: EntryRow }}
            items={{
                get: arr,
                getNewPage: () => selectedItems.getNewPageOfData(),
                getKey: (item) => item.entryId,
            }}
            querySettings={{
                set: selectedItems.setQuerySettings,
            }}
            dragAndDrop={{
                changeOrderFunction: changeOrderFunction,
                getOrder: (item: SelectedDataShape) => item.order,
            }}
        />
    );
}
