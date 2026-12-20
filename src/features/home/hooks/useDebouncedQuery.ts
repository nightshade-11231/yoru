import { useEffect, useState } from "react";

export const useDebouncedQuery = (query: string, debounceMs = 90) => {
	const [debouncedQuery, setDebouncedQuery] = useState<string>("");

	useEffect(() => {
		const trimmed = query.trim();

		if (!trimmed) {
			setDebouncedQuery("");
			return;
		}

		const timerId = setTimeout(() => {
			setDebouncedQuery(trimmed);
		}, debounceMs);

		return () => clearTimeout(timerId);
	}, [query, debounceMs]);

	return debouncedQuery;
};
