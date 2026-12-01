import { createMemo, createProjection, For, useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import css from "./right-tab.module.css";
import { createSignal } from "solid-js";
import { ChangeOrderPositions, SelectedDataShape } from "@entry-picker/shared";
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
        Record<string, ChangeOrderPositions>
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

    async function handlePointerUp(event: Event, entry:SelectedDataShape) {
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
        const replacedItem = selectedItems.items[Object.keys(hoverdOver)[0]];
        if (replacedItem) {
          const newOrder = hoverdOver[replacedItem.entryId] === 'above'
          selectedItems.changeOrder({entryId: element.id, targetOrder: replacedItem.order, position: hoverdOver[replacedItem.entryId]});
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
                draft[target.id] = ChangeOrderPositions.BELOW;
            });
        // target.style.margin =  `0 0 ${height}px 0`;
        else if (inside && !lowerHalf)
            setHoverdOver((draft) => {
                for (const key of Object.keys(draft)) delete draft[key];
                draft[target.id] = ChangeOrderPositions.ABOVE;
            });
        // target.style.margin =  `${height}px 0 0 0`;
          })
    }

    async function handleFilter(filterVal: string){
      selectedItems.setFilter(filterVal);
      // selectedItems.setQuerySettings(draft => {
      //     draft.offset = 0;
      //   });
      // selectedItems.setNoElementsLeft(false);
    }

    return (
        <div>
            <div>
                <h2>Picked entries</h2>
                <input
                    type="text"
                    placeholder="фильтр по id"
                    onInput={(element) => handleFilter(element.target.value)}
                />
            </div>
            <ul class={css["r-tab-scroll-wrap"]}>
                <For each={Object.keys(selectedItems.items)}>
                  {key => (
                        <li
                            id={key}
                            onPointerMove={handlePointerMove}
                            onPointerDown={(event) =>
                                handlePointerDown(event, selectedItems.items[key])
                            }
                            onPointerUp={(event)=>handlePointerUp(event,selectedItems.items[key])}
                            onPointerCancel={(event)=>handlePointerUp(event,selectedItems.items[key])}
                            onPointerLeave={(event)=>handlePointerUp(event,selectedItems.items[key])}
                            class={[
                                css["item"],
                                {
                                    [css["top"]]: hoverdOver[key] === ChangeOrderPositions.ABOVE,
                                    [css["bottom"]]:
                                        hoverdOver[key] === ChangeOrderPositions.BELOW,
                                },
                            ]}
                            style={{ order: selectedItems.items[key].order }}
                        >
                            {key}
                        </li>
                    )
                  }
                </For>
            </ul>
        </div>
    );
}
