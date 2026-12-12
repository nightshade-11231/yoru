import type { Precision } from "../../../context/types/SettingTypes";
import { sizeTable } from "../../stores/homeData";

const STANDARD_DECIMAL_PRECISION = 2n;
const scale = 10n ** STANDARD_DECIMAL_PRECISION;

export const convertFileSize = (size: bigint, targetPrecision: Precision) => {
	const targetPrecisionExponent = sizeTable[targetPrecision];
	const divisior = 1024n ** BigInt(targetPrecisionExponent);
	const result = ((size * scale) / divisior).toString();
	const splitIndex = result.length - Number(STANDARD_DECIMAL_PRECISION);

	return `${result.slice(0, splitIndex) || 0}${targetPrecision !== "B" ? `.${result.slice(splitIndex).padStart(Number(STANDARD_DECIMAL_PRECISION), "0")}` : ""}`;
};
