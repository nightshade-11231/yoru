import { cn } from "cn";
import { AnimatePresence, motion } from "motion/react";
import { type ChangeEvent, useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import type { ExplorerError } from "@/types/tauri";
import { MSIcon } from "@/utils/components/Icon";
import { useDebouncedQuery } from "../hooks/useDebouncedQuery";
import { search_in_path } from "../utils/search";
import { NavigationHistoryDropdown } from "./NavigationHistoryDropdown";

type HomeHeaderProps = {
	backwardNavigationDisabled: boolean;
	forwardNavigationDisabled: boolean;
	navigationHistory: Array<string | null>;
	moveInHistory: (path: string | null, forward: boolean) => void;
	moveInHistoryWithoutPush: () => void;
	displayedDirectory: string;
	userHostString: string | undefined;
	currentDirectory: string | null;
};

export const HomeHeader = ({
	backwardNavigationDisabled,
	forwardNavigationDisabled,
	navigationHistory,
	moveInHistory,
	moveInHistoryWithoutPush,
	displayedDirectory,
	userHostString,
	currentDirectory,
}: HomeHeaderProps) => {
	const [isSearchOpen, setSearchOpen] = useState<boolean>(false);
	const [searchQuery, setSearchQuery] = useState<string>("");
	const [searchResults, setSearchResults] = useState<string[]>();
	const [_explorerError, setExplorerError] = useState<ExplorerError | null>();

	useHotkeys("mod+f", () => setSearchOpen(true), { preventDefault: true });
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

	console.log(searchResults);

	return (
		<header className="py-4 flex items-center gap-2 justify-center relative">
			<div className="flex flex-row items-center left-0 absolute gap-2">
				<NavigationHistoryDropdown
					navigationHistory={navigationHistory
						.slice(
							Math.max(0, navigationHistory.length - 15),
							navigationHistory.length,
						)
						.toReversed()}
					onSelectPath={(path) => moveInHistory(path, true)}
				/>
				<button
					type="button"
					disabled={backwardNavigationDisabled}
					onClick={() => moveInHistory(null, false)}
					className={cn(
						"p-1.5 grid place-items-center bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100",
						backwardNavigationDisabled &&
							"text-ice/50 hover:bg-ice/5 cursor-not-allowed",
					)}
				>
					<MSIcon name="arrow_back" size={18}></MSIcon>
				</button>
				<button
					type="button"
					disabled={forwardNavigationDisabled}
					onClick={moveInHistoryWithoutPush}
					className={cn(
						"p-1.5 grid place-items-center bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100",
						forwardNavigationDisabled &&
							"text-ice/50 hover:bg-ice/5 cursor-not-allowed",
					)}
				>
					<MSIcon name="arrow_forward" size={18}></MSIcon>
				</button>
			</div>
			<motion.div
				layout
				className="py-2 px-4 bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border overflow-x-clip"
			>
				<AnimatePresence>
					{displayedDirectory ? (
						<motion.p
							layout="position"
							initial={{ opacity: 0, y: 5 }}
							animate={{ opacity: 1, y: 0 }}
						>
							{userHostString && (
								<span className="font-mono text-neutral-400 font-bold">
									{userHostString} •{" "}
								</span>
							)}
							{displayedDirectory}
						</motion.p>
					) : (
						<p className="invisible">placeholder</p>
					)}
				</AnimatePresence>
			</motion.div>
			<div className="absolute right-0">
				<motion.button
					type="button"
					onClick={() => setSearchOpen(true)}
					// inline styles work better with motion's layout
					style={{
						borderRadius: "6px",
					}}
					layout
					className={cn(
						"p-1.5 bg-ice/5 backdrop-blur-lg shadow-ice/5 shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100 overflow-x-clip flex justify-start",
						isSearchOpen && "w-80",
					)}
				>
					<motion.span
						layout="preserve-aspect"
						className="flex justify-center items-center"
					>
						<MSIcon name="search" size={18}></MSIcon>
						{isSearchOpen ? (
							<input
								onBlur={() => setSearchOpen(false)}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.currentTarget.blur();
									}
								}}
								placeholder="Type a filename..."
								// biome-ignore lint/a11y/noAutofocus: triggered intentionally by mod+f to search
								autoFocus={isSearchOpen}
								onChange={handleChange}
								className="focus:outline-0 px-1.5"
							></input>
						) : (
							<span className="px-1.5">{`Search in ${displayedDirectory}`}</span>
						)}
					</motion.span>
				</motion.button>
				{searchResults && (
					<motion.div className="bg-obsidian/10 backdrop-blur-lg">
						{searchResults.map((result) => (
							<p key={result}>{result}</p>
						))}
					</motion.div>
				)}
			</div>
		</header>
	);
};
