import { For, useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import css from "./right-tab.module.css";
import { createSignal } from "solid-js";
import { SelectedDataShape } from "../../types/general";

let movementHandler: (event: Event) => void;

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
    const [pickedItem, setPickedItem] = createSignal<SelectedDataShape>();
    let pointerDown = false;

    async function handlePointerDown(
        event: PointerEvent,
        entry: SelectedDataShape,
    ) {
        pointerDown = true;
        setTimeout(() => {
            console.log(pointerDown);
            if (!pointerDown) return;
            const element = event.target;
            if (!(element instanceof HTMLElement)) return;
            element.setPointerCapture(1);
            const startX = event.clientX;
            const startY = event.clientY;
            // element.classList.toggle(css['dragged-item']);
            // document.body.append(element);
            event.target?.addEventListener(
                "pointermove",
                pointerMove(startX, startY),
            );
            setPickedItem(entry);
        }, 500);
    }

    async function handlePointerUp(event: Event) {
        pointerDown = false;
        setPickedItem(undefined);
        const element = event.target;
        if (!(element instanceof HTMLElement)) return;
        if (element.hasPointerCapture(1)) {
            element.releasePointerCapture(1);
        }
        element.style.transform = "";
        element.style.marginTop = "";
        element.style.marginBottom = "";
        element.style.pointerEvents = "";
        element.removeEventListener("pointermove", movementHandler);
    }

    async function handlePointerMove(event: PointerEvent) {
        if (!pickedItem()) return;
        const element = event.currentTarget;
        if (!(element instanceof HTMLElement)) return;
        element.style.pointerEvents = "none";
        const target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLLIElement>("li");
        if (!target) return;
        console.log(target);
        const rect = target.getBoundingClientRect();
        const y = event.clientY;
        const inside = y < rect.bottom && y > rect.top;
        const lowerHalf = y > rect.bottom - rect.height / 2;
        const height = target.scrollHeight;
        console.log(height);
        if (inside && lowerHalf) target.style.margin = `0 0 ${height}px 0`;
        else if (inside && !lowerHalf)
            target.style.margin = `${height}px 0 0 0`;
        else target.style.margin = `0 0 0 0`;
    }

    return (
        <div>
            <div>
                <h2>Picked entries</h2>
            </div>
            <ul class={css["r-tab-scroll-wrap"]}>
                <For each={selectedItems.items}>
                    {(item) => (
                        <li
                            id={item.entryId}
                            onPointerMove={handlePointerMove}
                            onPointerDown={(event) =>
                                handlePointerDown(event, item)
                            }
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                            onPointerLeave={handlePointerUp}
                            class={css["item"]}
                            style={{ order: item.order }}
                        >
                            {item.entryId}
                        </li>
                    )}
                </For>
            </ul>
        </div>
    );
}
