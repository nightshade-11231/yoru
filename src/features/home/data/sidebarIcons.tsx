import {
	Download,
	Files,
	Folder,
	Headphones,
	House,
	type IconComponent,
	Image,
	Monitor,
	Video,
} from "@icons-d2/react/vadivam";

export const sidebarIcons: Record<string, IconComponent> = {
	home: House,
	desktop: Monitor,
	documents: Files,
	downloads: Download,
	pictures: Image,
	music: Headphones,
	videos: Video,
};

export const defaultSidebarIcon = Folder;
