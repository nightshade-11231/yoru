import { cn } from "cn";
import { AnimatePresence, motion } from "motion/react";
import { MSIcon } from "@/utils/components/Icon";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import { HomeSearch } from "./HomeSearch";
import { NavigationHistoryDropdown } from "./NavigationHistoryDropdown";

type HomeHeaderProps = {
	displayedDirectory: string;
	userHostString: string | undefined;
};

export const HomeHeader = ({
	displayedDirectory,
	userHostString,
}: HomeHeaderProps) => {
	const {
		forwardNavigationDisabled,
		backwardNavigationDisabled,
		currentDirectory,
		navigationHistory,
		moveInHistory,
		moveInHistoryWithoutPush,
	} = useNavigationHistory();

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
					onClick={() => moveInHistory(null, false)}
					className={cn(
						"p-1.5 grid place-items-center bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border hover:bg-ice/15 transition-colors duration-100",
						backwardNavigationDisabled &&
							"text-ice/50 hover:bg-ice/5 cursor-not-allowed",
					)}
				>
					<MSIcon name="arrow_back" size={18}></MSIcon>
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
					<MSIcon name="arrow_forward" size={18}></MSIcon>
				</button>
			</div>
			<motion.div
				layout
				className="py-2 px-4 bg-ice/5 backdrop-blur-lg rounded-md shadow-ice/10 w-fit shadow-2xl border-ice/5 border overflow-x-clip"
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
			<HomeSearch currentDirectory={currentDirectory} />
		</header>
	);
};
