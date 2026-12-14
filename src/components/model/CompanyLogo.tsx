import React, { useState } from "react";

interface CompanyLogoProps {
  company: string;
  className: string;
  eager?: boolean;
}

export const CompanyLogo = ({ company, className, eager }: CompanyLogoProps) => {
  const [failed, setFailed] = useState<string>();
  // 未收录图标的厂商直接显示首字母，避免反复请求不存在的文件。
  if (company === "Runway" || company === "Mistral AI" || company === failed) {
    return (
      <span aria-hidden className={`${className} grid place-items-center bg-butter-tint text-ink font-bold`}>
        {company.slice(0, 1).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={`/imgs/${company}.png`}
      alt=""
      className={`${className} object-contain`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(company)}
    />
  );
};
