import { FileQuestionMark } from "@icons-d2/react/vadivam";
import { cn } from "cn";
import { CircleAlert } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { FileEntry_Serialize } from "../../../types/tauri";
import { getFileIcon } from "../utils/fileIconCache";

const fileEntryVariants = {
	hidden: {
		opacity: 0,
		x: -5,
	},
	visible: {
		opacity: 1,
		x: 0,
	},
};

interface Props {
	entry: FileEntry_Serialize;
	onDoubleClick: (path: string, isDir: boolean) => void;
}

export const FileEntry = ({ entry, onDoubleClick }: Props) => {
	const [hovered, setHovered] = useState(false);
	const [fileIcon, setFileIcon] = useState<string | null>(null);

	const isHidden = entry.is_hidden && entry.is_system;
	const iconDescriptor = entry.icon_descriptor;

	// biome-ignore lint/correctness/useExhaustiveDependencies: all of the deps can change the file icon
	useEffect(() => {
		let active = true;
		setFileIcon(null);

		getFileIcon(entry)
			.then((icon) => {
				if (active) {
					setFileIcon(icon);
				}
			})
			.catch((error: unknown) => {
				if (active) {
					console.error(`Failed to load icon for ${entry.path}`, error);
				}
			});

		return () => {
			active = false;
		};
	}, [
		entry,
		entry.path,
		entry.is_dir,
		iconDescriptor.dummy_path,
		iconDescriptor.icon_cache_key,
		iconDescriptor.use_file_attrs,
	]);

	return (
		<motion.button
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onDoubleClick={() => onDoubleClick(entry.path, entry.is_dir)}
			variants={fileEntryVariants}
			className={cn(
				"py-1.5 px-4 flex flex-row items-center gap-2 select-none w-full rounded-md transition-colors duration-100",
				isHidden && "text-neutral-400",
				hovered && "file-entry bg-ice/10",
			)}
		>
			{fileIcon ? (
				<img
					alt=""
					src={fileIcon}
					className="h-4 w-4 shrink-0 object-contain"
				/>
			) : (
				<FileQuestionMark size={16} strokeWidth={3}></FileQuestionMark>
			)}
			<p>{`${entry.name.slice(0, 80)}${entry.name.length >= 80 ? "..." : ""}`}</p>
			<p className="font-mono ml-auto flex flex-row items-center gap-2 text-sm">
				{entry.is_dir ? "Directory" : entry.size_bytes}
			</p>
		</motion.button>
	);
};

export const ErrorFileEntry = ({ message }: { message: string }) => (
	<motion.div
		variants={fileEntryVariants}
		className="py-1.5 px-4 flex flex-row items-center gap-2 select-none w-full rounded-md text-red-200"
	>
		<CircleAlert size={16} strokeWidth={3} className="text-red-400" />
		<p>{`${message.slice(0, 80)}${message.length >= 80 ? "..." : ""}`}</p>
		<p className="font-mono ml-auto flex flex-row items-center gap-2 text-sm text-red-300">
			Error
		</p>
	</motion.div>
);
