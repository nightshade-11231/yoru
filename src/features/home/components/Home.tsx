import "material-symbols/outlined.css";
import { AnimatePresence } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useSettings } from "../../../context/Settings";
import {
	commands,
	type DirectoryListing_Serialize,
	type ExplorerError,
	type SidebarFolder,
} from "../../../types/tauri";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import { ModalError } from "./ErrorModal";
import { ExplorerEntries } from "./ExplorerEntries";
import { HomeHeader } from "./HomeHeader";
import { HomeSidebar } from "./HomeSidebar";

const GhostFibers = lazy(() => import("@/components/GhostFibers"));

export const Home = () => {
	const [entries, setEntries] = useState<DirectoryListing_Serialize>();
	const [error, setError] = useState<ExplorerError>();
	const [modalError, setModalError] = useState<string | null>();
	const [sidebarFolders, setSidebarFolders] = useState<SidebarFolder[]>();
	const [userHostString, setUserHostString] = useState<string>();
	const [showBackground, setShowBackground] = useState<boolean>(false);

	const { settings } = useSettings();

	const {
		forwardNavigationDisabled,
		backwardNavigationDisabled,
		currentDirectory,
		navigationHistory,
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
		(async () => {
			try {
				const folders = await commands.listSidebarFolders();
				if (active) setSidebarFolders(folders);
			} catch (error) {
				if (active) console.error("Failed to list sidebar folders", error);
			}
		})();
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
					<GhostFibers
						glowColor="#3b6bff"
						layers={2}
						twist={1.8}
						threads={116}
						fiberStyle="lines"
						depthOfField={1.1}
						hoverEffect="focus"
						intro
						mouseInteraction
						lineColor="#dff4ff"
						secondaryColor="#22d3ee"
						gradient="across"
						waves={0.85}
						volume={1.5}
						spread={1}
						scale={1}
						rotation={-29}
						perspective={0.65}
						density={1.5}
						thickness={1}
						tips={0.85}
						foldGlow={1}
						speed={0.5}
						flow={0.25}
						rollSpeed={0.15}
						focusDepth={0.2}
						particles={0.5}
						sparkle={1}
						glow={1.5}
						brightness={1}
						vignette={0.3}
						grain={0.06}
						mouseStrength={1}
						pulseOnClick
						lightMode={false}
					/>
				</Suspense>
			)}
			<div className="absolute top-0 left-0 w-full max-h-screen h-full flex flex-col px-6">
				<HomeHeader
					backwardNavigationDisabled={backwardNavigationDisabled}
					forwardNavigationDisabled={forwardNavigationDisabled}
					navigationHistory={navigationHistory}
					userHostString={userHostString}
					moveInHistory={moveInHistory}
					moveInHistoryWithoutPush={moveInHistoryWithoutPush}
					displayedDirectory={displayedDirectory}
					currentDirectory={currentDirectory}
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
						<ModalError
							error={modalError}
							onClose={() => setModalError(null)}
						></ModalError>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
};
