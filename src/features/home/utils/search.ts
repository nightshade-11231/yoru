import {
	commands,
	type ExplorerError,
	type SearchResponse,
} from "@/types/tauri";
import { quotes } from "../data/searchQuotes";

type SearchInPathResponse =
	| { result: "ok"; data: SearchResponse }
	| { result: "error"; data: ExplorerError };

const REQUEST_ID = 0;

export async function search_in_path(
	query: string,
	path: string | null,
	maxDepth: number,
): Promise<SearchInPathResponse | undefined> {
	const startedAt = performance.now();

	try {
		const result = await commands.searchCommand(
			query,
			path,
			String(REQUEST_ID),
			maxDepth,
		);

		if (result.status === "ok") {
			if (Number(result.data.request_id) !== REQUEST_ID) {
				return;
			} else {
				return {
					result: "ok",
					data: result.data,
				};
			}
		} else {
			return {
				result: "error",
				data: result.error,
			};
		}
	} catch (err) {
		console.log(`Search command failed: ${err}`);
	} finally {
		console.info(
			`[search] searchCommand for ${query.length} characters took ${(performance.now() - startedAt).toFixed(1)} ms`,
		);
	}
}

export const getQuote = () => {
	const random = Math.round(Math.random() * quotes.length);
	return quotes[random];
};
