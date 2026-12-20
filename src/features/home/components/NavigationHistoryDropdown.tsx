import { AnimatePresence, motion } from "motion/react";
import { MSIcon } from "@/utils/components/Icon";
import { useModal } from "@/utils/ts/useModal";

type NavigationHistoryDropdownProps = {
	navigationHistory: Array<string | null>;
	onSelectPath: (path: string | null) => void;
};

export const NavigationHistoryDropdown = ({
	navigationHistory,
	onSelectPath,
}: NavigationHistoryDropdownProps) => {
	const { isOpen, open, ref, close } = useModal();

	return (
		<>
			<button
				type="button"
				aria-expanded={isOpen}
				aria-controls="navigation-history-list"
				onClick={open}
				className="p-1.5 grid place-items-center bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100"
			>
				<MSIcon name="keyboard_arrow_down" size={18}></MSIcon>
			</button>
			<AnimatePresence>
				{isOpen && (
					<motion.div
						ref={ref}
						initial={{ opacity: 0, scale: 0.96 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.96 }}
						id="navigation-history-list"
						className="absolute top-0 left-0 z-50 w-fit max-w-120 bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 shadow-2xl border-ice/5 border origin-top-left overflow-hidden py-1.5"
					>
						{navigationHistory.map((path, index) => (
							<button
								type="button"
								// biome-ignore lint/suspicious/noArrayIndexKey: last resort
								key={`${path ?? "home"}-${index}`}
								onClick={() => {
									onSelectPath(path);
									close();
								}}
								className="py-1 w-full text-left px-3 hover:bg-ice/10 rounded-md transition-colors duration-100 flex flex-row items-center gap-2"
							>
								<span className="text-neutral-400 font-mono">
									{String(index + 1).padStart(2, "0")}
								</span>{" "}
								{path ?? "Home"}
							</button>
						))}
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
};
