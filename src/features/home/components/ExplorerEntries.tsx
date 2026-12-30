import { Search, X } from "@icons-d2/react/vadivam";
import { cn } from "cn";
import { motion, stagger } from "motion/react";
import { useMemo, useState } from "react";
import type { DirectoryListing_Serialize, ExplorerError } from "@/types/tauri";
import { ExplorerErrorHandler } from "./ExplorerErrorHandler";
import { ErrorFileEntry, FileEntry } from "./FileEntry";

const getEntryErrorMessage = (error: ExplorerError) => {
	switch (error.kind) {
		case "missingSpecialDir":
			return `Could not find home or special directory: ${error.payload}`;
		case "notFound":
			return `Could not find folder or directory: ${error.payload}`;
		case "notADir":
			return `The specified path isn't a directory: ${error.payload}`;
		case "permissionDenied":
			return `Permission denied trying to access ${error.payload.path}, ${error.payload.reason}`;
		case "io":
			return `I/O error on '${error.payload.path}', ${error.payload.reason}`;
		case "lockPoisoned":
			return "A Mutex (Mutually Exclusive) lock or RwLock (Read-Write Lock) was poisoned";
	}
};

const entryListVariants = {
	hidden: {
		opacity: 0,
	},
	visible: {
		opacity: 1,
		transition: {
			delayChildren: stagger(0.01),
		},
	},
};

type ExplorerEntriesProps = {
	error: ExplorerError | undefined;
	entries: DirectoryListing_Serialize | undefined;
	handleDoubleClick: (path: string, isDir: boolean) => void;
};

export const ExplorerEntries = ({
	entries,
	error,
	handleDoubleClick,
}: ExplorerEntriesProps) => {
	const [searchQuery, setSearchQuery] = useState("");
	const normalEntries = useMemo(
		() =>
			entries?.entries.filter((ent) => !ent.is_hidden && !ent.is_system) ?? [],
		[entries],
	);
	const filteredEntries = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		if (!query) return normalEntries;

		return normalEntries.filter((entry) =>
			entry.name.toLowerCase().includes(query),
		);
	}, [normalEntries, searchQuery]);

	return (
		<div
			className={cn(
				"flex flex-col overflow-y-scroll scrollbar-none min-h-0 flex-1 h-full items-center bg-ice/5 transition-colors duration-100 p-2 backdrop-blur-lg border-ice/5 border rounded-md",
				error && "justify-center",
			)}
		>
			{!error ? (
				<motion.div
					variants={entryListVariants}
					initial="hidden"
					animate="visible"
					className="flex flex-col relative z-40 w-full"
				>
					<div className="flex items-center py-1.5 px-4 gap-1.5">
						<Search
							size={16}
							strokeWidth={3}
							className="shrink-0 text-neutral-400"
						/>
						<input
							value={searchQuery}
							onChange={(event) => setSearchQuery(event.target.value)}
							placeholder="Search this folder..."
							aria-label="Search this folder"
							className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
						/>
						{searchQuery && (
							<button
								type="button"
								onClick={() => setSearchQuery("")}
								aria-label="Clear search"
								className="grid size-6 place-items-center rounded-sm text-neutral-400 hover:bg-ice/10 hover:text-ice"
							>
								<X size={14} strokeWidth={3} />
							</button>
						)}
					</div>
					{filteredEntries.map((entry) => (
						<FileEntry
							key={entry.path}
							entry={entry}
							onDoubleClick={handleDoubleClick}
						/>
					))}
					{entries?.entry_errors.map((entryError, index) => {
						const message = getEntryErrorMessage(entryError);
						return (
							<ErrorFileEntry
								// biome-ignore lint/suspicious/noArrayIndexKey: last resort
								key={`${entryError.kind}-${index}`}
								message={message}
							/>
						);
					})}
				</motion.div>
			) : (
				<ExplorerErrorHandler explorerError={error}></ExplorerErrorHandler>
			)}
		</div>
	);
};
