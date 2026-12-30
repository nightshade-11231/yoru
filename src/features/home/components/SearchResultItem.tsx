import { File, Folder, MapPin } from "@icons-d2/react/vadivam";
import { cn } from "cn";
import { motion } from "motion/react";
import type { SearchResult } from "@/types/tauri";

type SearchResultItemProps = {
	currentDirectory: string;
	result: SearchResult;
	searchQuery: string;
	onSelect: (result: SearchResult) => void;
};

export const SearchResultItem = ({
	currentDirectory,
	result,
	searchQuery,
	onSelect,
}: SearchResultItemProps) => {
	const isCurrentDirectory =
		result.path.toLowerCase() === currentDirectory.toLowerCase();
	const relative = result.relative_path;
	const searchIndexRaw = relative
		.toLowerCase()
		.indexOf(searchQuery.trim().toLowerCase());
	const searchIndex = Math.max(searchIndexRaw, 0);

	const head = relative.slice(0, searchIndex);
	const body = relative.slice(
		searchIndex,
		searchIndex + searchQuery.trim().length,
	);
	const tail = relative.slice(searchIndex + searchQuery.length);

	console.log(head, body, tail);
	console.log(searchIndex, searchQuery.length);

	return (
		<motion.button
			type="button"
			onClick={() => onSelect(result)}
			className="group flex w-full flex-wrap items-center gap-2 rounded-md px-4 py-2 text-left transition-colors duration-100 hover:bg-ice/10"
		>
			{isCurrentDirectory ? (
				<MapPin size={16} strokeWidth={3} className="shrink-0" />
			) : result.is_dir ? (
				<Folder size={16} strokeWidth={3} className="shrink-0" />
			) : (
				<File size={16} strokeWidth={3} className="shrink-0" />
			)}
			<span>
				{isCurrentDirectory ? (
					`${result.path} (You are here!)`
				) : (
					<>
						{head}
						<span
							className={cn(searchIndexRaw !== -1 && "bg-ice text-obsidian")}
						>
							{body}
						</span>
						{tail}
					</>
				)}
			</span>
			<span className="hidden break-all text-xs text-neutral-400 group-hover:inline group-focus-visible:inline self-end">
				{result.path}
			</span>
		</motion.button>
	);
};
