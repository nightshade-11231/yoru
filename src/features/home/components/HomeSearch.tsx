import {
	FileSearchCorner,
	FolderSearch,
	Search,
	X,
} from "@icons-d2/react/vadivam";
import { AnimatePresence, motion } from "motion/react";
import { type ChangeEvent, useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import type { ExplorerError, SearchResult } from "@/types/tauri";
import { useDebouncedQuery } from "../hooks/useDebouncedQuery";
import { search_in_path } from "../utils/search";
import { SearchResultItem } from "./SearchResultItem";

type HomeSearchProps = {
	currentDirectory: string;
	onSelectPath: (path: SearchResult) => void;
};

export const HomeSearch = ({
	currentDirectory,
	onSelectPath,
}: HomeSearchProps) => {
	const [isSearchOpen, setSearchOpen] = useState<boolean>(false);
	const [searchQuery, setSearchQuery] = useState<string>("");
	const [searchResults, setSearchResults] = useState<SearchResult[]>();
	const [_explorerError, setExplorerError] = useState<ExplorerError | null>();

	useHotkeys("mod+f", () => setSearchOpen(true), {
		preventDefault: true,
		enableOnFormTags: true,
	});
	useHotkeys("esc", () => setSearchOpen(false), { enableOnFormTags: true });
	const debouncedQuery = useDebouncedQuery(searchQuery, 250);

	const handleChange = (e: ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
		const value = e.target.value;
		setSearchQuery(value);
	};

	useEffect(() => {
		if (!debouncedQuery) {
			setSearchResults([]);
			setExplorerError(null);
			return;
		}

		let active = true;
		setExplorerError(null);

		search_in_path(debouncedQuery, currentDirectory)
			.then((hits) => {
				if (hits === undefined) {
					return;
				} else if (hits.result === "ok") {
					if (!active) return;
					setSearchResults(hits.data.results);
				} else if (hits.result === "error") {
					if (!active) return;
					setExplorerError(hits.data);
				}
			})
			.catch((err) => {
				console.log(`Failed to search: ${err}`);
			});

		return () => {
			active = false;
		};
	}, [debouncedQuery, currentDirectory]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: clears the results when the search overlay opens or closes
	useEffect(() => {
		void setSearchResults([]);
	}, [isSearchOpen]);

	return (
		<div className="absolute right-0">
			<button
				type="button"
				onClick={() => setSearchOpen(true)}
				className="p-1.5 bg-ice/5 backdrop-blur-lg shadow-ice/5 shadow-2xl border-ice/5 border rounded-md hover:bg-ice/15 transition-colors duration-100 flex justify-start"
			>
				<span className="flex justify-center items-center">
					<FileSearchCorner size={16} strokeWidth={3}></FileSearchCorner>
					<span className="px-1.5 flex flex-row items-center gap-1.5">
						Search{" "}
						<span className="text-xs font-bold text-neutral-400 flex flex-row items-center gap-1">
							<span className="bg-ice/5 rounded-sm backdrop-blur-lg size-5 grid place-items-center aspect-square">
								⌘
							</span>
							<span className="bg-ice/5 rounded-sm backdrop-blur-lg size-5 grid place-items-center aspect-square">
								F
							</span>
						</span>
					</span>
				</span>
			</button>
			<AnimatePresence>
				{isSearchOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setSearchOpen(false)}
						className="fixed inset-0 z-50 flex items-start justify-center bg-neutral-950/50 backdrop-blur-lg px-4 py-20"
					>
						<motion.div
							initial={{ opacity: 0, y: -8, scale: 0.98 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: -8, scale: 0.98 }}
							onClick={(event) => event.stopPropagation()}
							role="dialog"
							aria-modal="true"
							aria-label="Search files"
							className="glass-modal w-full max-w-2xl overflow-hidden rounded-md max-h-full"
						>
							<div className="flex items-center gap-3 border-b border-ice/10 py-2 px-4">
								<Search size={16} strokeWidth={3}></Search>
								<input
									// biome-ignore lint/a11y/noAutofocus: the search input is focused when the overlay opens
									autoFocus
									onChange={handleChange}
									placeholder="Type a filename..."
									className="min-w-0 flex-1 bg-transparent focus:outline-0"
								/>
								<button
									type="button"
									onClick={() => setSearchOpen(false)}
									aria-label="Close search"
									className="grid size-8 place-items-center rounded-md hover:bg-ice/10"
								>
									<X size={16} strokeWidth={3}></X>
								</button>
							</div>
							<div className="max-h-full overflow-y-auto py-2">
								{searchResults && searchResults.length > 0 ? (
									searchResults.map((result) => (
										<SearchResultItem
											key={result.path}
											result={result}
											currentDirectory={currentDirectory}
											searchQuery={searchQuery}
											onSelect={(selectedResult) => {
												onSelectPath(selectedResult);
												setSearchOpen(false);
											}}
										/>
									))
								) : (
									<div className="grid place-items-center gap-4 py-30">
										<FolderSearch size={36}></FolderSearch>
										<p>Search results will appear here.</p>
									</div>
								)}
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};
