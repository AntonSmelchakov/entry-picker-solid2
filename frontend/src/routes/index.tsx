import { Title } from "@solidjs/meta";
import Counter from "../components/Counter";
import logo from "../logo.svg";
import css from "./index.module.css";
import { For, Show, createMemo, createSignal, createStore } from "solid-js";
import { getData } from "../data/connector";
import { DataShape, QueryOptions } from "../types/general";
import { onSettled } from "solid-js";
import { untrack } from "solid-js";
import LeftTab from "../components/left-tab/left-tab";

export default function Home() {


    return (
        <div class={css["main-wrap"]}>
            <LeftTab/>
            <div>
                <div>
                    <h2>Picked entries</h2>
                </div>
                <ul></ul>
            </div>
        </div>
    );
}
