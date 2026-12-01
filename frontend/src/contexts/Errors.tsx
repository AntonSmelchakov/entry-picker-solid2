import {
    action,
    createContext,
    createSignal,
    createStore,
    ParentProps,
} from "solid-js";
import {
    ChangeOrderPayload,
    ResponseStatus,
    type DataShape,
    type QueryOptions,
    type SelectedDataShape,
} from "@entry-picker/shared";
import connector from "../data/connector";

type errorsValue = ReturnType<typeof errors>;

function errors() {
    const [error,setError] = createSignal('');

    return { error,setError };
}

export const ErrorsContext = createContext<errorsValue>();

export function ErrorsProvider(props: ParentProps) {
    return (
        <ErrorsContext value={errors()}>
            {props.children}
        </ErrorsContext>
    );
}
