import "material-symbols/outlined.css";
import { AnimatePresence, motion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useSettings } from "../../../context/Settings";
import {
	commands,
	type DirectoryListing_Serialize,
	type ExplorerError,
	type SidebarFolder,
} from "../../../types/tauri";
import { MSIcon } from "../../../utils/components/Icon";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import { ExplorerEntries } from "./ExplorerEntries";
import { HomeHeader } from "./HomeHeader";
import { HomeSidebar } from "./HomeSidebar";

const AeroShards = lazy(() => import("@/components/AeroShards"));

export const Home = () => {
	const [entries, setEntries] = useState<DirectoryListing_Serialize>();
	const [error, setError] = useState<ExplorerError>();
	const [modalError, setModalError] = useState<string | null>();
	const [sidebarFolders, setSidebarFolders] = useState<SidebarFolder[]>();
	const [userHostString, setUserHostString] = useState<string>();
	const [showBackground, setShowBackground] = useState(false);

	const { settings } = useSettings();

	const {
		forwardNavigationDisabled,
		backwardNavigationDisabled,
		currentDirectory,
		moveInHistory,
		moveInHistoryWithoutPush,
	} = useNavigationHistory();

	const getUserHostString = async () => {
		const userHostArray = await commands.getUserInfo();

		setUserHostString(`${userHostArray[0]}@${userHostArray[1]}`);
	};

	const execute = async (path: string) => {
		try {
			const result = await commands.executeWithShell(path);
			if (result.status === "error") setModalError(result.error);
		} catch (e) {
			setModalError(`An unexpected error has occured: ${e}`);
		}
	};

	const handleDoubleClick = async (path: string, isDir: boolean) => {
		if (isDir) {
			moveInHistory(path, true);
		} else {
			execute(path);
		}
	};

	useEffect(() => {
		let active = true;
		setEntries(undefined);
		setError(undefined);

		const loadEntries = async () => {
			try {
				const result = await commands.listDir(currentDirectory);
				if (!active) return;

				if (result.status === "ok") {
					setEntries(result.data);
					setError(undefined);
				} else {
					setEntries(undefined);
					setError(result.error);
				}
			} catch (error) {
				if (active) {
					console.error("Failed to list directory", error);
				}
			}
		};

		void loadEntries();

		return () => {
			active = false;
		};
	}, [currentDirectory]);

	useEffect(() => {
		let active = true;

		commands
			.listSidebarFolders()
			.then((folders) => {
				if (active) {
					setSidebarFolders(folders);
				}
			})
			.catch((error: unknown) => {
				if (active) {
					console.error("Failed to list sidebar folders", error);
				}
			});

		return () => {
			active = false;
		};
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: this should run once
	useEffect(() => {
		getUserHostString();
	}, []);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => setShowBackground(true), 100);
		return () => window.clearTimeout(timeoutId);
	}, []);

	const displayedDirectory =
		currentDirectory ??
		sidebarFolders?.find((folder) => folder.id === "home")?.path ??
		"";

	return (
		<div className="w-full h-screen">
			{showBackground && (
				<Suspense fallback={null}>
					<AeroShards
						shardColor="#896ABD"
						accentColor="#A855F7"
						placement="full"
						material="chrome"
						markers="dots"
						count={1300}
						depthOfField={0.75}
						vignette={0.3}
						mouseInteraction
						pulseOnClick
						holdToGather={false}
						lightMode={false}
						shardSize={1}
						spread={1}
						twist={1}
						billow={1}
						speed={1}
						scale={1}
						glow={0.35}
						grain={0.06}
						intro
						mouseStrength={0.6}
						parallax={0.5}
						paused={false}
					/>
				</Suspense>
			)}
			<div className="absolute top-0 left-0 w-full max-h-screen h-full flex flex-col px-6">
				<HomeHeader
					backwardNavigationDisabled={backwardNavigationDisabled}
					forwardNavigationDisabled={forwardNavigationDisabled}
					userHostString={userHostString}
					moveInHistory={moveInHistory}
					moveInHistoryWithoutPush={moveInHistoryWithoutPush}
					displayedDirectory={displayedDirectory}
				></HomeHeader>
				<div className="w-full flex flex-row flex-1 min-h-0 pb-4 h-full">
					<HomeSidebar
						moveInHistory={moveInHistory}
						sidebarFolders={sidebarFolders}
					></HomeSidebar>
					<ExplorerEntries
						error={error}
						entries={entries}
						handleDoubleClick={handleDoubleClick}
						settings={settings}
					></ExplorerEntries>
				</div>
				<AnimatePresence>
					{modalError && (
						<motion.button
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							type="button"
							onClick={() => setModalError(null)}
							className="flex flex-col gap-4 justify-center items-center w-full h-screen bg-neutral-950/50 backdrop-blur-lg absolute top-0 left-0 z-50"
						>
							<MSIcon name="bug_report" size={56}></MSIcon>
							<div className="flex flex-col gap-1 text-center">
								<h1 className="text-2xl font-bold">
									Yoru encountered an error.
								</h1>
								<p>{modalError}</p>
							</div>
						</motion.button>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
};
