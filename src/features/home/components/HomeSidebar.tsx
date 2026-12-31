import type { SidebarFolder } from "@/types/tauri";
import { defaultSidebarIcon, sidebarIcons } from "../data/sidebarIcons.ts";

type HomeSidebarProps = {
	sidebarFolders: SidebarFolder[] | undefined;
	moveInHistory: (path: string, forward: boolean) => void;
};

export const HomeSidebar = ({
	sidebarFolders,
	moveInHistory,
}: HomeSidebarProps) => {
	return (
		<aside className="flex flex-col max-w-60 w-full py-2 bg-ice/5 backdrop-blur-lg border-ice/5 border rounded-md">
			{sidebarFolders?.map((folder) => {
				const Icon = sidebarIcons[folder.id] ?? defaultSidebarIcon;
				return (
					<button
						onClick={() => {
							moveInHistory(folder.path, true);
						}}
						key={folder.id}
						type="button"
						className="py-1.5 flex flex-row items-center gap-2 select-none w-full rounded-md transition-colors duration-100 hover:bg-ice/10 px-3 hover:text-cyan-glow"
					>
						<p>{folder.label}</p>
						<Icon size={16} strokeWidth={3} className="shrink-0 ml-auto" />
					</button>
				);
			})}
		</aside>
	);
};
