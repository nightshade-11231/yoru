import type { Precision } from '../../context/types/SettingTypes'

const sizeTable: Record<Precision, number> = {
  B: 0,
  KB: 1,
  MB: 2,
  GB: 3,
  TB: 4
}

const STANDARD_DECIMAL_PRECISION = 3n
const scale = 10n ** STANDARD_DECIMAL_PRECISION

export const convertFileSize = (size: bigint, targetPrecision: Precision) => {
  const targetPrecisionExponent = sizeTable[targetPrecision]
  const divisior = 1024n ** BigInt(targetPrecisionExponent)
  const result = ((size * scale) / divisior).toString()
  const splitIndex = result.length - Number(STANDARD_DECIMAL_PRECISION)

  console.log(result)

  return `${result.slice(0, splitIndex) || 0}${targetPrecision !== 'B' ? `.${result.slice(splitIndex).padStart(Number(STANDARD_DECIMAL_PRECISION), '0')}` : ''}`
}
