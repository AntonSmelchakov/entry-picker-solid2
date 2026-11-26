import { Title } from "@solidjs/meta";
import Counter from "../components/Counter";
import logo from "../logo.svg";
import css from "./index.module.css";
import { For, Show, createContext, createMemo, createSignal, createStore, useContext } from "solid-js";
import { getData } from "../data/connector";
import { DataShape, QueryOptions } from "@entry-picker/shared";
import { onSettled } from "solid-js";
import { untrack } from "solid-js";
import LeftTab from "../components/left-tab/left-tab";
import { SelectedItemsContext, SelectedItemsProvider } from "../contexts/SelectedItems";
import RightTab from "../components/right-tab/right-tab";

export default function Home() {
    const selectedItems = useContext(SelectedItemsContext);

    return (
        <div class={css["main-wrap"]}>
            <LeftTab/>
            <RightTab/>
        </div>
    );
}
