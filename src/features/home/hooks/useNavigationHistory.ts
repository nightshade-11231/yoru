import { useEffect, useState } from "react";
import { useBootConfig } from "@/context/bootconfig/providers/BootConfigProvider";

export const useNavigationHistory = () => {
	const { initPath } = useBootConfig();
	const [navigationHistory, setNavigationHistory] = useState<Array<string>>(
		() => {
			const saved = sessionStorage.getItem("navHst");
			const history = saved ? JSON.parse(saved) : [initPath];

			return history;
		},
	);
	const [navigationIndex, setNavigationIndex] = useState<number>(() => {
		const saved = sessionStorage.getItem("navIdx");
		const idx = saved ? parseInt(saved, 10) || 0 : 0;

		return idx;
	});

	const forwardNavigationDisabled =
		navigationIndex === navigationHistory.length - 1;
	const backwardNavigationDisabled =
		navigationHistory.length === 0 || navigationIndex === 0;

	const moveInHistory = (path: string, forward: boolean) => {
		const newIdx = forward
			? navigationIndex + (navigationHistory[navigationIndex] !== path ? 1 : 0)
			: Math.max(0, navigationIndex - 1);

		if (forward) {
			const currentPath = navigationHistory[navigationIndex];

			if (currentPath === path) return;

			const newHistory = [
				...navigationHistory.slice(0, navigationIndex + 1),
				path,
			];

			setNavigationHistory(newHistory);
		}

		setNavigationIndex(newIdx);
	};

	const moveInHistoryWithoutPush = () => {
		const newIdx = navigationIndex + 1;
		setNavigationIndex(newIdx);
	};

	const currentDirectory = navigationHistory[navigationIndex];

	useEffect(() => {
		sessionStorage.setItem("navIdx", String(navigationIndex));
		sessionStorage.setItem("navHst", JSON.stringify(navigationHistory));
	}, [navigationHistory, navigationIndex]);

	return {
		currentDirectory,
		navigationHistory,
		moveInHistory,
		moveInHistoryWithoutPush,
		forwardNavigationDisabled,
		backwardNavigationDisabled,
	};
};
