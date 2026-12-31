import { FolderSearch, Search, X } from "@icons-d2/react/vadivam";
import { Settings } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ChangeEvent, useEffect, useState } from "react";
import type { ExplorerError, SearchResult } from "@/types/tauri";
import { useDebouncedQuery } from "../hooks/useDebouncedQuery";
import { getQuote, search_in_path } from "../utils/search";
import { SearchResultItem } from "./SearchResultItem";

type SearchOverlayProps = {
	isOpen: boolean;
	currentDirectory: string;
	onSelectPath: (path: SearchResult) => void;
	onClose: () => void;
};

export const SearchOverlay = ({
	isOpen,
	currentDirectory,
	onSelectPath,
	onClose,
}: SearchOverlayProps) => {
	const [isSettingsOpen, setSettingsOpen] = useState<boolean>(false);
	const [maxDepth, setMaxDepth] = useState<number>(6);
	const [searchQuery, setSearchQuery] = useState<string>("");
	const [searchResults, setSearchResults] = useState<SearchResult[]>();
	const [quote, setQuote] = useState(() => getQuote());
	const [_explorerError, setExplorerError] = useState<ExplorerError | null>();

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

		search_in_path(debouncedQuery, currentDirectory, maxDepth)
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
	}, [debouncedQuery, currentDirectory, maxDepth]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: clears the results when the search overlay opens or closes
	useEffect(() => {
		void setSearchResults([]);
		void setQuote(getQuote());
	}, [isOpen]);

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			onClick={onClose}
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
				<div className="flex items-center gap-2 border-b border-ice/10 py-2 px-4">
					<Search size={16} strokeWidth={3}></Search>
					<input
						// biome-ignore lint/a11y/noAutofocus: the search input is focused when the overlay opens
						autoFocus
						onChange={handleChange}
						placeholder={quote}
						className="min-w-0 flex-1 bg-transparent focus:outline-0"
					/>
					<button
						type="button"
						onClick={() => setSettingsOpen((open) => !open)}
						aria-label="Search settings"
						aria-expanded={isSettingsOpen}
						aria-controls="search-settings"
						className="grid size-8 place-items-center rounded-md hover:bg-ice/10"
					>
						<Settings size={16} strokeWidth={3} />
					</button>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close search"
						className="grid size-8 place-items-center rounded-md hover:bg-ice/10"
					>
						<X size={16} strokeWidth={3}></X>
					</button>
				</div>
				<AnimatePresence mode="popLayout">
					{isSettingsOpen ? (
						<motion.div
							initial={{ x: "-100%", opacity: 0 }}
							animate={{ x: 0, opacity: 1 }}
							exit={{ x: "100%", opacity: 0 }}
							transition={{
								stiffness: 350,
								damping: 32,
								mass: 1,
								type: "spring",
							}}
							key="settings"
							id="search-settings"
							className="p-4"
						>
							<div className="flex items-center justify-between gap-4">
								<label htmlFor="search-max-depth" className="text-sm">
									Maximum search depth
								</label>
								<output
									htmlFor="search-max-depth"
									className="text-sm tabular-nums"
								>
									{maxDepth}
								</output>
							</div>
							<input
								id="search-max-depth"
								type="range"
								min={1}
								max={20}
								step={1}
								value={maxDepth}
								onChange={(event) =>
									setMaxDepth(Number(event.currentTarget.value))
								}
								aria-valuetext={`${maxDepth} levels`}
								className="mt-3 w-full accent-ice"
							/>
							<p className="mt-1 text-xs opacity-70">
								Controls how many directory levels are searched.
							</p>
						</motion.div>
					) : (
						<motion.div
							initial={{ x: "-100%", opacity: 0 }}
							animate={{ x: 0, opacity: 1 }}
							exit={{ x: "100%", opacity: 0 }}
							transition={{
								stiffness: 350,
								damping: 32,
								mass: 1,
								type: "spring",
							}}
							key="searches"
							className="max-h-full overflow-y-auto py-2"
						>
							{searchResults && searchResults.length > 0 ? (
								searchResults.map((result) => (
									<SearchResultItem
										key={result.path}
										result={result}
										currentDirectory={currentDirectory}
										searchQuery={searchQuery}
										onSelect={(selectedResult) => {
											onSelectPath(selectedResult);
											onClose();
										}}
									/>
								))
							) : (
								<div className="grid place-items-center gap-4 py-30">
									<FolderSearch size={36}></FolderSearch>
									<p>Search results will appear here.</p>
								</div>
							)}
						</motion.div>
					)}
				</AnimatePresence>
			</motion.div>
		</motion.div>
	);
};
