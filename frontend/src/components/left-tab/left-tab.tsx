import { createMemo, createSignal, createStore, For, onSettled } from "solid-js";
import { getData } from "../../data/connector";
import css from "./left-tab.module.css";
import { DataShape, QueryOptions, ResponseStatus } from "../../types/general";
import { Show } from "solid-js";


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


export default function LeftTab(){
  const [querySettings, setQuerySettings] = createStore<QueryOptions>({
      offset: 0,
      amount: 20,
  });
  const [lEntries, setLEntries] = createStore<DataShape[]>([]);

  let lTabContainer!: HTMLUListElement;
  let lTabScrollMark!: HTMLDivElement;
  const [isScrollMarkVisible, setScrollMark] = createSignal(true);

  let dataLoading = false;

  const [noElementsLeft, setNoElementsLeft] = createSignal(false);

  async function getNewPageOfData() {
      setQuerySettings((draft) => {
          draft.offset += draft.amount;
      });
      const newEntries = await getData(querySettings);
      if (newEntries.message === ResponseStatus.ERROR) return;
      const entries = newEntries.entries;
      if (!entries) return;
      setLEntries((draft) => {
          draft.push(...entries);
      });
      if (entries.length === 0) setNoElementsLeft(true);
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

  onSettled(() => {
      const lTabScrollObserver = new IntersectionObserver(
          ([mark]) => {
              setScrollMark(mark.isIntersecting);
              console.log(mark, "observed");
          },
          { threshold: 0.1, root: lTabContainer },
      );

      lTabScrollObserver.observe(lTabScrollMark);
      getNewPageOfData();
      return () => lTabScrollObserver.disconnect();
  });


  const [filter, setFilter] = createSignal('');
  const visibleEntires = createMemo(()=>{
    const filteredList = filter() !== '' ? lEntries.filter(entry=>entry.id.includes(filter())) : lEntries;
    return filteredList
  })

  return(
    <div>
      <div>
          <h2>Entries list</h2>
        <input type="text" placeholder="фильтр по id" onInput={(element)=>setFilter(element.target.value)}/>
        <button>Добавить новую запись</button>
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
          <For each={visibleEntires()}>{(entry) => <li>{entry.id}</li>}</For>
          <div ref={lTabScrollMark}>
              <Show
                  when={noElementsLeft()}
                  fallback={
                    <>
                     Прокручивай что бы загрузить ещё!
                    </>
                  }
              >Похоже Записи закончились :(
              </Show>
          </div>
      </ul>
  </div>)
}
