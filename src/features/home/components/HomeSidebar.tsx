import { iconTable } from "@/features/stores/homeData";
import type { SidebarFolder } from "@/types/tauri";
import { MSIcon } from "@/utils/components/Icon";

type HomeSidebarProps = {
	sidebarFolders: SidebarFolder[] | undefined;
	moveInHistory: (path: string | null, forward: boolean) => void;
};

export const HomeSidebar = ({
	sidebarFolders,
	moveInHistory,
}: HomeSidebarProps) => {
	return (
		<aside className="flex flex-col max-w-60 w-full py-2 bg-neutral-50/5 backdrop-blur-lg border-neutral-50/5 border rounded-md">
			{sidebarFolders?.map((folder) => (
				<button
					onClick={() => {
						if (
							folder.path ===
							sidebarFolders.find((folder) => folder.id === "home")?.path
						) {
							moveInHistory(null, true);
						} else {
							moveInHistory(folder.path, true);
						}
					}}
					key={folder.id}
					type="button"
					className="py-1.5 flex flex-row items-center gap-2 select-none w-full rounded-md transition-colors duration-100 hover:bg-neutral-50/10 px-3 hover:text-purple-400"
				>
					<p className="text-neutral-50">{folder.label}</p>
					<MSIcon
						size={18}
						name={iconTable[folder.id as string]}
						className="ml-auto"
					></MSIcon>
				</button>
			))}
		</aside>
	);
};
