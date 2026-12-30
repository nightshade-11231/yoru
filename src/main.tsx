import ReactDOM from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";
import { BootConfigProvider } from "./context/bootconfig/providers/BootConfigProvider";
import type { BootConfigContextType } from "./context/bootconfig/types/bootConfig";
import { commands } from "./types/tauri";

const bootyoru = async () => {
	const initConfigFromRust = await commands.boot();

	const renderRoot = () => {
		if (initConfigFromRust.init_path) {
			const initConfig: BootConfigContextType = {
				initPath: initConfigFromRust.init_path,
			};

			return (
				<BootConfigProvider initConfig={initConfig}>
					<App />
					<Toaster position="bottom-center" richColors theme="dark" />
				</BootConfigProvider>
			);
		} else {
			return <div></div>;
		}
	};

	ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
		renderRoot(),
	);
};

void bootyoru();
