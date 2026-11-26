import {
    createMemo,
    createProjection,
    createSignal,
    createStore,
    For,
    onFlush,
    onSettled,
} from "solid-js";
import { addData, getData } from "../../data/connector";
import css from "./left-tab.module.css";
import type { DataShape, QueryOptions} from "@entry-picker/shared";
import {ResponseStatus } from "@entry-picker/shared";
import { Show } from "solid-js";
import { useContext } from "solid-js";
import { SelectedItemsContext } from "../../contexts/SelectedItems";
import { untrack } from "solid-js";

function onScrollFactory(handler: (e: Event) => void) {
    return (element: HTMLElement) => {
        element.addEventListener("scroll", handler, { passive: true });
        element.addEventListener("wheel", handler, { passive: true });
        element.addEventListener("touchmove", handler, { passive: true });
        document.addEventListener("keydown", handler, { passive: true });

        return () => {
            element.removeEventListener("scroll", handler);
            element.removeEventListener("wheel", handler);
            element.removeEventListener("touchmove", handler);
            document.removeEventListener("keydown", handler);
        };
    };
}

export default function LeftTab() {
    const selectedItems = useContext(SelectedItemsContext);

    const [filter, setFilter] = createSignal("");
    const [querySettings, setQuerySettings] = createStore<QueryOptions>({
        offset: 0,
        amount: 20,
    });

    const [lEntries, setLEntries] = createStore<DataShape[]>(async ()=>{
      const response = await getData({
        offset: 0,
        amount:querySettings.amount,
        filter: filter(),
      });

      return response.entries;
    },[]);

    let lTabContainer!: HTMLUListElement;
    let lTabScrollMark!: HTMLDivElement;
    const [isScrollMarkVisible, setScrollMark] = createSignal(true);

    let dataLoading = false;

    const [noElementsLeft, setNoElementsLeft] = createSignal(false);

    async function getNewPageOfData() {
        setQuerySettings((draft) => {
            draft.offset += draft.amount;
        });
        const newEntries = await getData({
          offset: querySettings.offset + querySettings.amount,
          amount: querySettings.amount,
          filter: filter(),
        });
        if (newEntries.message === ResponseStatus.ERROR) return;
        const entries = newEntries.entries;
        if (!entries) return;

        const addedIds = new Set(addedItems.map((item) => item.id));
        const filteredEntries = entries.filter(
            (item) => !addedIds.has(item.id),
        );
        setLEntries((draft) => {
            draft.push(...filteredEntries);
        });
        if (filteredEntries.length === 0) setNoElementsLeft(true);
    }

    async function lTabScrollHandler(event: Event | KeyboardEvent) {
        if (!isScrollMarkVisible() || dataLoading) return;
        if (
            event.type === "keydown" &&
            event instanceof KeyboardEvent &&
            event.key !== "ArrowDown"
        )
            return;
        dataLoading = true;
        await getNewPageOfData();
        dataLoading = false;
    }

    async function handleEntryPress(entry: DataShape) {
        if (!selectedItems.items.some((item) => item.entryId === entry.id))
            selectedItems.add(entry);
        else
          selectedItems.remove(entry);
    }

    async function handleFilter(filterVal: string){
      setFilter(filterVal);
      setQuerySettings(draft => {
          draft.offset = 0;
        });
      setNoElementsLeft(false);
    }

    onSettled(() => {
        const lTabScrollObserver = new IntersectionObserver(
            ([mark]) => {
                setScrollMark(mark.isIntersecting);
            },
            { threshold: 0.1, root: lTabContainer },
        );

        lTabScrollObserver.observe(lTabScrollMark);
        // getNewPageOfData();
        return () => lTabScrollObserver.disconnect();
    });
//
//     const visibleEntires = createMemo(() => {
//         const filteredList =
//             filter() !== "" ?
//                 lEntries.filter((entry) => entry.id.includes(filter()))
//             :   lEntries;
//         return filteredList;
//     });

    const [errorText, setErrorText] = createSignal("");
    const [addedItems, setAddedItems] = createStore<DataShape[]>([]);
    const [newEntryId, setNewEntryId] = createSignal("");
    const addNewEntry = async () => {
        if (!newEntryId()) return;
        const response = await addData({ id: newEntryId() });
        if (response.status === ResponseStatus.ERROR) {
            setErrorText(response.message);
            return;
        }
        const entries = response.entries;
        if (!entries) {
            setErrorText("В ответе отсутствуют записи");
            return;
        }
        setAddedItems((draft) => {
            draft.push(...entries);
        });
        setLEntries((draft) => {
            draft.push(...entries);
        });
    };

    const highligntedEntries = createProjection<Record<string, boolean>>(
        (draft) => {
            for (const key of Object.keys(draft)) delete draft[key];
            for (const item of selectedItems.items) draft[item.entryId] = true;
        },
        {},
    );

    return (
        <div>
            <div>
                <h2>Entries list</h2>
                <input
                    type="text"
                    placeholder="фильтр по id"
                    onInput={(element) => handleFilter(element.target.value)}
                />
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
                    <Show when={errorText()}>{errorText()}</Show>
                    <button onClick={() => addNewEntry()}>
                        Добавить запись
                    </button>
                    <button command="close" commandfor="new-entry">
                        Закрыть
                    </button>
                </dialog>
            </div>
            <ul
                tabindex="0"
                autofocus
                class={css["l-tab-scroll-wrap"]}
                ref={[
                    (el) => (lTabContainer = el),
                    onScrollFactory(lTabScrollHandler),
                ]}
            >
                <For each={lEntries}>
                    {(entry) => (
                        <li
                            class={{
                                [css["selected"]]: highligntedEntries[entry.id],
                            }}
                            onClick={() => handleEntryPress(entry)}
                        >
                            {entry.id}
                        </li>
                    )}
                </For>
                <div ref={lTabScrollMark}>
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
