import { createProjection, For, useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import css from "./right-tab.module.css";
import { createSignal } from "solid-js";
import { SelectedDataShape } from "@entry-picker/shared";
import { createStore } from "solid-js";

let movementHandler: (event: Event) => void;
let moveFrame: number | undefined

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
    let placeholderItem!: HTMLLIElement;

    const [hoverdOver, setHoverdOver] = createStore<
        Record<string, "top" | "bottom">
    >({});

    async function handlePointerDown(
        event: PointerEvent,
        entry: SelectedDataShape,
    ) {
        pointerDown = true;
        setTimeout(() => {
            console.log(event);
            if (!pointerDown) return;
            const element = event.target;
            if (!(element instanceof HTMLElement)) return;
            element.classList.add(css["dragged"]);
            const rect = element.getBoundingClientRect();
            element.setPointerCapture(1);
            const startX = event.clientX;
            const startY = event.clientY;
            element.style.top = `${event.layerY}px`;
            element.style.left = `${event.layerX}px`;
            event.target?.addEventListener(
                "pointermove",
                pointerMove(startX, startY),
            );
            setPickedItem(entry);
        }, 500);
    }

    async function handlePointerUp(event: Event) {
        if(!pointerDown) return;
        pointerDown = false;
        if (moveFrame !== undefined) {
          cancelAnimationFrame(moveFrame);
          moveFrame = undefined;
        }
        setPickedItem(undefined);
        const element = event.target;
        if (!(element instanceof HTMLElement)) return;
        if (element.hasPointerCapture(1)) {
            element.releasePointerCapture(1);
        }
        element.style.transform = "";
        element.style.top = "auto";
        element.style.left = "auto";
        element.classList.remove(css["dragged"]);
        element.removeEventListener("pointermove", movementHandler);
        const replacedItem = selectedItems.items.find(item => item.entryId === Object.keys(hoverdOver)[0])
        if (replacedItem) {
          const newOrder = hoverdOver[replacedItem.entryId] === 'top' ? replacedItem.order-1 : replacedItem.order+1
          console.log(replacedItem.order,replacedItem.entryId,hoverdOver[replacedItem.entryId],element.id,newOrder)
          selectedItems.changeOrder({entryId: element.id,order: newOrder});
        }
        setHoverdOver((draft) => {
            for (const key of Object.keys(draft)) delete draft[key];
        });
    }

    async function handlePointerMove(
        event: PointerEvent,
    ) {
        if (!pointerDown || !pickedItem()) return;
        if (moveFrame !== undefined) {
            cancelAnimationFrame(moveFrame);
          }
        moveFrame = requestAnimationFrame(()=>{

        const target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLLIElement>("li:not(.dragged)");
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const y = event.clientY;
        const inside = y < rect.bottom && y > rect.top;
        const lowerHalf = y > rect.bottom - rect.height / 2;
        // const height = element.scrollHeight;
        if (inside && lowerHalf)
            setHoverdOver((draft) => {
                for (const key of Object.keys(draft)) delete draft[key];
                draft[target.id] = "bottom";
            });
        // target.style.margin =  `0 0 ${height}px 0`;
        else if (inside && !lowerHalf)
            setHoverdOver((draft) => {
                for (const key of Object.keys(draft)) delete draft[key];
                draft[target.id] = "top";
            });
        // target.style.margin =  `${height}px 0 0 0`;
          })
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
                            class={[
                                css["item"],
                                {
                                    [css["top"]]: hoverdOver[item.entryId] === "top",
                                    [css["bottom"]]:
                                        hoverdOver[item.entryId] === "bottom",
                                },
                            ]}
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
