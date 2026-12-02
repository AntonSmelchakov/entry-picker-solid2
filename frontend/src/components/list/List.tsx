import {
    ChangeOrderPositions,
    QueryOptions,
    ResponseStatus,
} from "@entry-picker/shared";
import {
    createStore,
    onSettled,
    Refreshable,
    Show,
    StoreSetter,
    useContext,
    For,
    Component,
    Switch,
    Match,
} from "solid-js";
import { createSignal } from "solid-js";
import { ErrorsContext } from "../../contexts/Errors";
import css from "./List.module.css";
import { JSX } from "@solidjs/web/types/index.server.js";

export function onScrollFactory(handler: (e: Event) => void) {
    return (element: HTMLElement) => {
        element.addEventListener("scroll", handler, { passive: true });
        element.addEventListener("wheel", handler, { passive: true });
        element.addEventListener("touchmove", handler, { passive: true });

        return () => {
            element.removeEventListener("scroll", handler);
            element.removeEventListener("wheel", handler);
            element.removeEventListener("touchmove", handler);
        };
    };
}

interface BackendResponse<DataShape> {
    status: ResponseStatus;
    message: string;
    entries: DataShape[];
}

interface ListProps<DataShape> {
    list: {
        name: string;
        item: Component<{ item: DataShape }>;
    };
    items: {
        get: DataShape[];
        getNewPage: () => Promise<DataShape[] | undefined>;
        add?: (id: string) => Promise<void>;
        onClick?: (item: DataShape) => void;
        isHighlighted?: (item: DataShape) => boolean;
        getKey: (item: DataShape) => string;
    };
    querySettings: {
        set: StoreSetter<QueryOptions>;
    };
    dragAndDrop?: {
        changeOrderFunction: (
            hoverdOver: Record<string, ChangeOrderPositions>,
            element: HTMLElement,
        ) => void;
        getOrder: (item: DataShape) => number;
    };
}

export default function List<DataShape>(props: ListProps<DataShape>) {
    const error = useContext(ErrorsContext);

    let tabContainer!: HTMLUListElement;
    let tabScrollMark!: HTMLDivElement;
    let dataLoading = false;

    const [isScrollMarkVisible, setScrollMark] = createSignal(true);
    const [noElementsLeft, setNoElementsLeft] = createSignal(false);

    // const [items, setItems] = [props.items.get, props.items.set];

    async function tabScrollHandler(event: Event) {
        if (!isScrollMarkVisible() || dataLoading) return;
        dataLoading = true;
        const result = await props.items.getNewPage();
        if (Array.isArray(result) && result.length === 0) setNoElementsLeft(true)
        dataLoading = false;
    }

    async function handleFilter(filterVal: string) {
        props.querySettings.set((draft) => {
            draft.offset = 0;
            draft.filter = filterVal;
        });
        setNoElementsLeft(false);
    }

    const [newEntryId, setNewEntryId] = createSignal("");
    const addNewEntry = async () => {
        props.items.add?.(newEntryId());
    };

    //drag&drop
    let movementHandler: (event: Event) => void;
    let moveFrame: number | undefined;
    let pointerDown = false;

    const [pickedItem, setPickedItem] = createSignal<DataShape>();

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

    const [hoverdOver, setHoverdOver] = createStore<
        Record<string, ChangeOrderPositions>
    >({});

    async function handlePointerDown(event: PointerEvent, entry: DataShape) {
        pointerDown = true;
        setTimeout(() => {
            if (!pointerDown) return;
            const element = event.target;
            if (!(element instanceof HTMLElement)) return;
            element.classList.add(css["dragged"]);
            element.setPointerCapture(1);
            const startX = event.clientX;
            const startY = event.clientY;
            element.style.top = `${event.layerY}px`;
            element.style.left = `${event.layerX}px`;
            event.target?.addEventListener(
                "pointermove",
                pointerMove(startX, startY),
            );
            setPickedItem(() => entry);
        }, 500);
    }

    async function handlePointerUp(event: Event, entry: DataShape) {
        if (!pointerDown) return;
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
        props.dragAndDrop?.changeOrderFunction(hoverdOver, element);
        setHoverdOver((draft) => {
            for (const key of Object.keys(draft)) delete draft[key];
        });
    }

    async function handlePointerMove(event: PointerEvent) {
        if (!pointerDown || !pickedItem()) return;
        if (moveFrame !== undefined) {
            cancelAnimationFrame(moveFrame);
        }
        moveFrame = requestAnimationFrame(() => {
            const target = document
                .elementFromPoint(event.clientX, event.clientY)
                ?.closest<HTMLLIElement>("li:not(.dragged)");
            if (!target) return;
            const rect = target.getBoundingClientRect();
            const y = event.clientY;
            const inside = y < rect.bottom && y > rect.top;
            const lowerHalf = y > rect.bottom - rect.height / 2;
            if (inside && lowerHalf)
                setHoverdOver((draft) => {
                    for (const key of Object.keys(draft)) delete draft[key];
                    draft[target.id] = ChangeOrderPositions.BELOW;
                });
            else if (inside && !lowerHalf)
                setHoverdOver((draft) => {
                    for (const key of Object.keys(draft)) delete draft[key];
                    draft[target.id] = ChangeOrderPositions.ABOVE;
                });
        });
    }

    onSettled(() => {
        const tabScrollObserver = new IntersectionObserver(
            ([mark]) => {
                setScrollMark(mark.isIntersecting);
            },
            { threshold: 0.1, root: tabContainer },
        );

        tabScrollObserver.observe(tabScrollMark);
        return () => tabScrollObserver.disconnect();
    });

    return (
        <div>
            <div>
                <h2>{props.list.name}</h2>
                <input
                    type="text"
                    placeholder="фильтр по id"
                    onInput={(element) => handleFilter(element.target.value)}
                />
                <Show when={props.items.add}>
                    <button command="show-modal" commandfor="new-entry">
                        Добавить новую запись
                    </button>
                    <dialog id="new-entry" class={css["new-entry-dialog"]}>
                        <input
                            type="text"
                            placeholder="введите произвольное id нового элемента"
                            onInput={(element) =>
                                setNewEntryId(element.target.value)
                            }
                        />
                        <Show when={error.error()}>{error.error()}</Show>
                        <button onClick={() => addNewEntry()}>
                            Добавить запись
                        </button>
                        <button command="close" commandfor="new-entry">
                            Закрыть
                        </button>
                    </dialog>
                </Show>
            </div>
            <ul
                tabindex="0"
                autofocus
                class={css["l-tab-scroll-wrap"]}
                ref={[
                    (el) => (tabContainer = el),
                    onScrollFactory(tabScrollHandler),
                ]}
            >
                <For each={props.items.get}>
                    {(item) => (
                        <Switch>
                            <Match when={!props.dragAndDrop}>
                                <li
                                    class={{
                                        [css["selected"]]:
                                            props.items.isHighlighted?.(item),
                                    }}
                                    onClick={() => props.items.onClick?.(item)}
                                >
                                    <props.list.item item={item} />
                                </li>
                            </Match>
                            <Match when={props.dragAndDrop}>
                                <li
                                    id={props.items.getKey(item)}
                                    onPointerMove={handlePointerMove}
                                    onPointerDown={(event) =>
                                        handlePointerDown(event, item)
                                    }
                                    onPointerUp={(event) =>
                                        handlePointerUp(event, item)
                                    }
                                    onPointerCancel={(event) =>
                                        handlePointerUp(event, item)
                                    }
                                    onPointerLeave={(event) =>
                                        handlePointerUp(event, item)
                                    }
                                    class={[
                                        css["item"],
                                        {
                                            [css["top"]]:
                                                hoverdOver[
                                                    props.items.getKey(item)
                                                ] ===
                                                ChangeOrderPositions.ABOVE,
                                            [css["bottom"]]:
                                                hoverdOver[
                                                    props.items.getKey(item)
                                                ] ===
                                                ChangeOrderPositions.BELOW,
                                        },
                                    ]}
                                    style={{
                                        order: props.dragAndDrop?.getOrder(
                                            item,
                                        ),
                                    }}
                                >
                                    {props.items.getKey(item)}
                                </li>
                            </Match>
                        </Switch>
                    )}
                </For>
                <div ref={tabScrollMark}>
                    <Show
                        when={noElementsLeft()}
                        fallback={<>Прокручивай что бы загрузить ещё!</>}
                    >
                        Похоже Записи закончились :(
                    </Show>
                </div>
            </ul>
        </div>
    );
}
