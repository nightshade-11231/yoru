import ReactDOM from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
	<>
		<App />
		<Toaster position="bottom-center" richColors theme="dark"></Toaster>
	</>,
);
