import { useEffect, useState } from "react";

export const useNavigationHistory = () => {
	const [navigationHistory, setNavigationHistory] = useState<
		Array<string | null>
	>(() => {
		const saved = sessionStorage.getItem("navHst");
		const history = saved ? JSON.parse(saved) : [null];

		return history;
	});
	const [navigationIndex, setNavigationIndex] = useState<number>(() => {
		const saved = sessionStorage.getItem("navIdx");
		const idx = saved ? parseInt(saved, 10) || 0 : 0;

		return idx;
	});

	const forwardNavigationDisabled =
		navigationIndex === navigationHistory.length - 1;
	const backwardNavigationDisabled =
		navigationHistory.length === 0 || navigationIndex === 0;

	const moveInHistory = (path: string | null, forward: boolean) => {
		const newIdx = forward
			? navigationIndex + (navigationHistory.at(-1) !== path ? 1 : 0)
			: Math.max(0, navigationIndex - 1);

		if (forward) {
			if (navigationHistory.at(-1) !== path) {
				if (navigationIndex !== navigationHistory.length) {
					const currentHst = navigationHistory;
					currentHst.splice(navigationIndex + 1);

					setNavigationHistory(currentHst);
				}

				navigationHistory.push(path);
				setNavigationIndex(newIdx);
			}
		}

		if (!forward) setNavigationIndex(newIdx);

		setNavigationHistory(navigationHistory);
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
