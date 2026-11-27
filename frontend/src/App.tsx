import { Title } from "@solidjs/meta";
import { Loading } from "solid-js";
import { paths, Router } from "./router";
import "normalize.css";
import "./App.css";
import { SelectedItemsProvider } from "./contexts/SelectedItems";

export default function App() {
    return (
        <Router>
            {(props) => (
                <>
                    <Title>Entry Picker</Title>
                    <header>
                        <h1>Pick an ENTRY!</h1>
                    </header>
                    <main>
                        <Loading fallback={<>Loading…</>}>
                            {props.children}
                        </Loading>
                    </main>
                    <footer>
                        <h1>Pick an ENTRY!</h1>
                    </footer>
                </>
            )}
        </Router>
    );
}
