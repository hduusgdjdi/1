import { PhoneCountry } from './phoneCountries';

/**
 * 生成随机手机号
 * @param country 国家配置
 * @returns 完整的手机号（包含区号）
 */
export function generatePhoneNumber(country: PhoneCountry): string {
  const { dialCode, format, prefixRules, length } = country;

  // 选择一个随机前缀
  const prefix = prefixRules && prefixRules.length > 0
    ? prefixRules[Math.floor(Math.random() * prefixRules.length)]
    : '';

  // 计算还需要生成多少位数字
  const remainingLength = length - prefix.length;

  // 生成随机数字
  let randomDigits = '';
  for (let i = 0; i < remainingLength; i++) {
    randomDigits += Math.floor(Math.random() * 10);
  }

  // 组合号码
  const fullNumber = prefix + randomDigits;

  // 应用格式化
  let formatted = format;
  let digitIndex = 0;
  let result = '';

  for (let i = 0; i < formatted.length; i++) {
    if (formatted[i] === 'X') {
      result += fullNumber[digitIndex] || '0';
      digitIndex++;
    } else {
      result += formatted[i];
    }
  }

  return `${dialCode} ${result}`;
}

/**
 * 批量生成手机号
 * @param country 国家配置
 * @param count 生成数量
 * @returns 手机号数组
 */
export function generatePhoneNumbers(country: PhoneCountry, count: number): string[] {
  const numbers: string[] = [];
  const uniqueNumbers = new Set<string>();

  let attempts = 0;
  const maxAttempts = count * 10; // 防止无限循环

  while (uniqueNumbers.size < count && attempts < maxAttempts) {
    const number = generatePhoneNumber(country);
    uniqueNumbers.add(number);
    attempts++;
  }

  return Array.from(uniqueNumbers);
}

/**
 * 将手机号列表导出为文本
 * @param numbers 手机号数组
 * @param country 国家信息
 * @returns 文本内容
 */
export function exportPhoneNumbers(numbers: string[], country: PhoneCountry): string {
  const header = `# ${country.name} (${country.dialCode}) 手机号列表\n`;
  const timestamp = `# 生成时间: ${new Date().toLocaleString('zh-CN')}\n`;
  const count = `# 总数: ${numbers.length}\n\n`;

  return header + timestamp + count + numbers.join('\n');
}

/**
 * 下载文件
 * @param content 文件内容
 * @param filename 文件名
 */
export function downloadFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
