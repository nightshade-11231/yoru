import { cn } from "cn";
import { motion } from "motion/react";
import { type ChangeEvent, useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import type { ExplorerError } from "@/types/tauri";
import { MSIcon } from "@/utils/components/Icon";
import { useDebouncedQuery } from "../hooks/useDebouncedQuery";
import { search_in_path } from "../utils/search";

type HomeSearchProps = {
	currentDirectory: string | null;
};

export const HomeSearch = ({ currentDirectory }: HomeSearchProps) => {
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
						<span className="px-1.5 flex flex-row items-center gap-1.5">
							Search{" "}
							<span className="text-xs font-bold text-neutral-400 flex flex-row items-center gap-1">
								<span className="bg-ice/5 rounded-sm backdrop-blur-lg size-5 grid place-items-center aspect-square">
									<MSIcon name="keyboard_command_key" size={14}></MSIcon>{" "}
								</span>
								<span className="bg-ice/5 rounded-sm backdrop-blur-lg size-5 grid place-items-center aspect-square">
									F
								</span>
							</span>
						</span>
					)}
				</motion.span>
			</motion.button>
			{searchResults && searchResults.length > 0 && (
				<motion.div className="absolute top-9 right-0 z-50 w-fit max-w-120 bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 shadow-2xl border-ice/5 border origin-top-left overflow-hidden py-1.5">
					{searchResults.map((result) => {
						const index = result.indexOf(currentDirectory ?? "");
						const body = result.slice(
							currentDirectory?.length ?? 0 + index,
							result.length,
						);

						console.log(currentDirectory?.length);

						return (
							<p key={result} className="py-1 px-3">
								{body}
							</p>
						);
					})}
				</motion.div>
			)}
		</div>
	);
};
