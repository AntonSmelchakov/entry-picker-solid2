import css from "./index.module.css";
import { useContext } from "solid-js";
import LeftTab from "../components/left-tab/left-tab";
import {
    SelectedItemsContext,
    SelectedItemsProvider,
} from "../contexts/SelectedItems";
import RightTab from "../components/right-tab/right-tab";
import { ErrorsProvider } from "../contexts/Errors";

export default function Home() {
    return (
            <SelectedItemsProvider>
                <div class={css["main-wrap"]}>
                    <LeftTab />
                    <RightTab />
                </div>
            </SelectedItemsProvider>
    );
}
