export type Precision = "B" | "KB" | "MB" | "GB" | "TB";

export interface Settings {
	bytePrecision: Precision;
	showHiddenFiles: boolean;
}

export interface SettingsContextType {
	settings: Settings;
	setSettings: React.Dispatch<React.SetStateAction<Settings>>;
	reset: () => void;
}
