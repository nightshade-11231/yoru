import { ChevronLeft, ChevronRight } from "@icons-d2/react/vadivam";
import { cn } from "cn";
import { AnimatePresence, motion } from "motion/react";
import { HomeSearch } from "./HomeSearch";
import { NavigationHistoryDropdown } from "./NavigationHistoryDropdown";

type HomeHeaderProps = {
	userHostString: string | undefined;
	currentDirectory: string;
	navigationHistory: string[];
	moveInHistory: (path: string, forward: boolean) => void;
	moveInHistoryWithoutPush: () => void;
	forwardNavigationDisabled: boolean;
	backwardNavigationDisabled: boolean;
	execute: (path: string) => Promise<void>;
};

export const HomeHeader = ({
	userHostString,
	currentDirectory,
	navigationHistory,
	moveInHistory,
	moveInHistoryWithoutPush,
	forwardNavigationDisabled,
	backwardNavigationDisabled,
	execute,
}: HomeHeaderProps) => {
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
					onClick={() => moveInHistory("src/yoru/dummy", false)}
					className={cn(
						"p-1.5 grid place-items-center bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100",
						backwardNavigationDisabled &&
							"text-ice/50 hover:bg-ice/5 cursor-not-allowed",
					)}
				>
					<ChevronLeft size={16} strokeWidth={3}></ChevronLeft>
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
					<ChevronRight size={16} strokeWidth={3}></ChevronRight>
				</button>
			</div>
			<motion.div
				layout
				className="py-2 px-4 bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border overflow-x-clip"
			>
				<AnimatePresence>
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
						{currentDirectory}
					</motion.p>
				</AnimatePresence>
			</motion.div>
			<HomeSearch
				currentDirectory={currentDirectory}
				onSelectPath={(path) => {
					if (path.is_dir) {
						moveInHistory(path.path, true);
					} else {
						execute(path.path);
					}
				}}
			/>
		</header>
	);
};
