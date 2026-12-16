import { cn } from "cn";
import { AnimatePresence, motion, stagger } from "motion/react";
import type { Settings } from "@/context/types/SettingTypes";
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
			delayChildren: stagger(0.02),
		},
	},
};

type ExplorerEntriesProps = {
	error: ExplorerError | undefined;
	entries: DirectoryListing_Serialize | undefined;
	handleDoubleClick: (path: string, isDir: boolean) => void;
	settings: Settings;
};

export const ExplorerEntries = ({
	entries,
	error,
	handleDoubleClick,
	settings,
}: ExplorerEntriesProps) => {
	const { showHiddenFiles } = settings;

	const hiddenEntries =
		entries?.entries.filter((ent) => ent.is_hidden && ent.is_system) ?? [];
	const normalEntries =
		entries?.entries.filter((ent) => !ent.is_hidden && !ent.is_system) ?? [];

	return (
		<div
			className={cn(
				"flex flex-col overflow-y-scroll scrollbar-none min-h-0 flex-1 h-full items-center bg-neutral-50/5 transition-colors p-2 backdrop-blur-lg border-neutral-50/5 border",
				error && "justify-center",
			)}
		>
			{!error ? (
				<motion.div
					variants={entryListVariants}
					initial="hidden"
					animate="visible"
					style={{ borderRadius: "6px" }}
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
			<AnimatePresence>
				{showHiddenFiles ? (
					!error ? (
						<motion.div
							variants={entryListVariants}
							initial="hidden"
							animate="visible"
							exit="hidden"
							className="flex flex-col relative z-40 w-full"
						>
							{hiddenEntries.map((entry) => (
								<FileEntry
									key={entry.path}
									entry={entry}
									onDoubleClick={handleDoubleClick}
								/>
							))}
						</motion.div>
					) : (
						<ExplorerErrorHandler explorerError={error}></ExplorerErrorHandler>
					)
				) : null}
			</AnimatePresence>
		</div>
	);
};
