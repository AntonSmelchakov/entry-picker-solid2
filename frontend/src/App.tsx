import { Title } from "@solidjs/meta";
import { Loading } from "solid-js";
import { paths, Router } from "./router";
import "normalize.css";
import "./App.css";
import { SelectedItemsProvider } from "./contexts/SelectedItems";
import { ErrorsProvider } from "./contexts/Errors";
import Footer from "./components/footer/footer";

export default function App() {
    return (
        <Router>
            {(props) => (
              <ErrorsProvider>
                    <Title>Entry Picker</Title>
                    <header>
                        <h1>Pick an ENTRY!</h1>
                    </header>
                    <main>
                        <Loading fallback={<>Loading…</>}>
                            {props.children}
                        </Loading>
                    </main>
<Footer/>
              </ErrorsProvider>
            )}
        </Router>
    );
}
