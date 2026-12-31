import { FileSearchCorner } from "@icons-d2/react/vadivam";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import type { SearchResult } from "@/types/tauri";
import { SearchOverlay } from "./SearchOverlay";

type HomeSearchProps = {
	currentDirectory: string;
	onSelectPath: (path: SearchResult) => void;
};

export const HomeSearch = ({
	currentDirectory,
	onSelectPath,
}: HomeSearchProps) => {
	const [isSearchOpen, setSearchOpen] = useState<boolean>(false);

	useHotkeys("mod+shift+f", () => setSearchOpen(true), {
		preventDefault: true,
		enableOnFormTags: true,
	});
	useHotkeys("esc", () => setSearchOpen(false), { enableOnFormTags: true });

	return (
		<div className="absolute right-0">
			<button
				type="button"
				onClick={() => setSearchOpen(true)}
				className="p-1.5 flex items-center gap-1.5 bg-ice/5 backdrop-blur-lg shadow-ice/5 shadow-2xl border-ice/5 border rounded-md hover:bg-ice/15 transition-colors duration-100 justify-start"
			>
				<FileSearchCorner size={16} strokeWidth={3}></FileSearchCorner>
				Recursive Search
			</button>
			<AnimatePresence>
				{isSearchOpen && (
					<SearchOverlay
						isOpen={isSearchOpen}
						currentDirectory={currentDirectory}
						onSelectPath={onSelectPath}
						onClose={() => setSearchOpen(false)}
					/>
				)}
			</AnimatePresence>
		</div>
	);
};
