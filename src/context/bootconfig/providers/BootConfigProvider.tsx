import { createContext, type ReactNode, useContext } from "react";
import type { BootConfigContextType } from "../types/bootConfig";

const BootConfigContext = createContext<BootConfigContextType | undefined>(
	undefined,
);

type BootConfigProviderProps = {
	initConfig: BootConfigContextType;
	children: ReactNode;
};

export const BootConfigProvider = ({
	initConfig,
	children,
}: BootConfigProviderProps) => {
	return <BootConfigContext value={initConfig}>{children}</BootConfigContext>;
};

export const useBootConfig = () => {
	const context = useContext(BootConfigContext);
	if (!context)
		throw new Error("useBootConfig must be used within a BootConfigProvider");
	return context;
};
