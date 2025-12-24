import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "随机手机号生成器 - 支持全球239个国家",
  description: "专业的随机手机号生成工具，支持全球239个国家和地区的真实手机号格式，批量生成、一键下载，适合开发测试使用。",
  keywords: "手机号生成器,随机手机号,电话号码生成,测试手机号,开发工具,国际手机号",
};

export default function SjhLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
