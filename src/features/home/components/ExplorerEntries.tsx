import { cn } from "cn";
import { motion, stagger } from "motion/react";
import type { DirectoryListing_Serialize, ExplorerError } from "@/types/tauri";
import { ExplorerErrorHandler } from "./ExplorerErrorHandler";
import { FileEntry } from "./FileEntry";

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
	const normalEntries =
		entries?.entries.filter((ent) => !ent.is_hidden && !ent.is_system) ?? [];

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
					{normalEntries.map((entry) => (
						<FileEntry
							key={entry.path}
							entry={entry}
							onDoubleClick={handleDoubleClick}
						/>
					))}
				</motion.div>
			) : (
				<ExplorerErrorHandler explorerError={error}></ExplorerErrorHandler>
			)}
		</div>
	);
};
