import { QueryOptions, ResponseStatus } from "@entry-picker/shared";
import { createStore, onSettled, Refreshable, Show, StoreSetter, useContext, For, Component } from "solid-js";
import { createSignal } from "solid-js";
import { ErrorsContext } from "../../contexts/Errors";
import css from "./List.module.css"
import { JSX } from "@solidjs/web/types/index.server.js";

export function onScrollFactory(handler: (e: Event) => void) {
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

interface BackendResponse<DataShape>{
  status: ResponseStatus;
  message: string;
  entries: DataShape[];
}

interface ListProps<DataShape>{
  list: {
    name: string;
    item: Component<{ item: DataShape }>;
  }
  items: {
    get: DataShape[];
    set: StoreSetter<DataShape[]>;
    onClick?: (item:DataShape)=>void;
    isHighlighted?: (item: DataShape) => boolean;
  },
  data: {
          get: (query: QueryOptions) => Promise<BackendResponse<DataShape>>;
          add: (item: {id: string}) => Promise<BackendResponse<DataShape>>;
      };
}

export default function List<DataShape>(props: ListProps<DataShape>){
  const error = useContext(ErrorsContext);

  let tabContainer!: HTMLUListElement;
  let tabScrollMark!: HTMLDivElement;
  let dataLoading = false;

  const [isScrollMarkVisible, setScrollMark] = createSignal(true);
  const [noElementsLeft, setNoElementsLeft] = createSignal(false);

  const [querySettings, setQuerySettings] = createStore({
      filter: '',
      amount: 20,
      offset: 0,
  });

  const [items, setItems] = [props.items.get,props.items.set];

  async function getNewPageOfData() {
      setQuerySettings((draft) => {
          draft.offset += draft.amount;
      });
      const newEntries = await props.data.get({
        offset: querySettings.offset + querySettings.amount,
        amount: querySettings.amount,
        filter: querySettings.filter,
      });
      if (newEntries.status === ResponseStatus.ERROR) {
        error.setError(newEntries.message)
        return;
      }
      const entries = newEntries.entries;
      if (!entries) return;
      setItems((draft) => {
          draft.push(...entries);
      });
      if (entries.length === 0) setNoElementsLeft(true);
  }

  async function tabScrollHandler(event: Event) {
      if (!isScrollMarkVisible() || dataLoading) return;
      dataLoading = true;
      await getNewPageOfData();
      dataLoading = false;
  }

  async function handleFilter(filterVal: string){
    setQuerySettings(draft => {
        draft.offset = 0;
        draft.filter =filterVal;
      });
    setNoElementsLeft(false);
  }

  const [newEntryId, setNewEntryId] = createSignal("");
  const addNewEntry = async () => {
      if (!props.data.add || !newEntryId()) return;
      const response = await props.data.add({ id: newEntryId() });
      if (response.status === ResponseStatus.ERROR) {
          error.setError(response.message);
          return;
      }
      const entries = response.entries;
      if (!entries) {
          error.setError("В ответе отсутствуют записи");
          return;
      }
      setItems((draft) => {
          draft.push(...entries);
      });
  };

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

  return (<div>
      <div>
          <h2>{props.list.name}</h2>
          <input
              type="text"
              placeholder="фильтр по id"
              onInput={(element) => handleFilter(element.target.value)}
          />
          <Show when={props.data.add}>
          <button command="show-modal" commandfor="new-entry">
              Добавить новую запись
          </button>
          </Show>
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
          <For each={items}>
              {(item) => (
                  <li
                      class={{
                          [css["selected"]]: props.items.isHighlighted?.(item),
                      }}
                      onClick={() => props.items.onClick?.(item)}
                  >
                      <props.list.item item={item} />
                  </li>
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
  </div>)
}
