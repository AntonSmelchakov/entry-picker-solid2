import { Show, useContext } from "solid-js"
import { ErrorsContext } from "../../contexts/Errors"


export default function Footer(){
  const errors = useContext(ErrorsContext);
  return (
    <footer>
    <Show when={errors.error()} fallback={(
      <h1>Pick an ENTRY!</h1>
    )}>
      <p>{errors.error()}</p>
    </Show>
  </footer>)
}
