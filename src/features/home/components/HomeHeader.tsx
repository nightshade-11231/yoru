import { cn } from "cn";
import { AnimatePresence, motion } from "motion/react";
import { MSIcon } from "@/utils/components/Icon";
import { NavigationHistoryDropdown } from "./NavigationHistoryDropdown";

type HomeHeaderProps = {
	backwardNavigationDisabled: boolean;
	forwardNavigationDisabled: boolean;
	navigationHistory: Array<string | null>;
	moveInHistory: (path: string | null, forward: boolean) => void;
	moveInHistoryWithoutPush: () => void;
	displayedDirectory: string;
	userHostString: string | undefined;
};

export const HomeHeader = ({
	backwardNavigationDisabled,
	forwardNavigationDisabled,
	navigationHistory,
	moveInHistory,
	moveInHistoryWithoutPush,
	displayedDirectory,
	userHostString,
}: HomeHeaderProps) => {
	return (
		<header className="py-4 flex items-center gap-2 justify-center relative">
			<div className="flex flex-row items-center gap-2 absolute left-0">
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
						"p-1.5 grid place-items-center bg-neutral-50/5 backdrop-blur-lg rounded-md shadow-neutral-50/10 w-fit shadow-2xl border-neutral-50/5 border hover:bg-neutral-50/10 transition-colors duration-100",
						backwardNavigationDisabled &&
							"bg-neutral-50/5 border-neutral-50/5 text-neutral-400 hover:bg-neutral-50/5 hover:border-neutral-50/5 cursor-not-allowed",
					)}
				>
					<MSIcon name="arrow_back" size={18}></MSIcon>
				</button>
				<button
					type="button"
					disabled={forwardNavigationDisabled}
					onClick={moveInHistoryWithoutPush}
					className={cn(
						"p-1.5 grid place-items-center bg-neutral-50/5 backdrop-blur-lg rounded-md shadow-neutral-50/10 w-fit shadow-2xl border-neutral-50/5 border hover:bg-neutral-50/10 transition-colors duration-100",
						forwardNavigationDisabled &&
							"bg-neutral-50/5 border-neutral-50/5 text-neutral-400 hover:bg-neutral-50/5 hover:border-neutral-50/5 cursor-not-allowed",
					)}
				>
					<MSIcon name="arrow_forward" size={18}></MSIcon>
				</button>
			</div>
			<motion.div
				layout
				className="py-2 px-4 bg-neutral-50/5 backdrop-blur-lg rounded-md shadow-neutral-50/10 w-fit shadow-2xl border-neutral-50/5 border overflow-x-clip"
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
		</header>
	);
};
