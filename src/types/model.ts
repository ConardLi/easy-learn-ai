/**
 * AI 模型相关类型定义
 */

export interface RelatedLink {
  title: string;
  url: string;
}

export interface AIModel {
  modelName: string;
  company: string;
  country: string;
  openSourceStatus: "开源" | "闭源";
  releaseDate: string;
  /** 资料核对日，与模型首发日分开记录。 */
  verifiedAt?: string;
  apiId?: string;
  apiStatus?: string;
  description: string;
  modelTags: string[];
  /** 长度以 K Token 计。0 或缺失代表暂无数据或不适用。 */
  contextWindow?: number;
  maxInputTokenLength?: number;
  maxGenerationTokenLength?: number;
  maxOutputNote?: string;
  maxOutputResolution?: string;
  outputImageMaxResolution?: string;
  maxGenerationVideoDuration?: number;
  relatedLinks: RelatedLink[];
  parent?: string;
}

export type SortOption =
  | "releaseDate-desc"
  | "releaseDate-asc"
  | "contextWindow-desc"
  | "contextWindow-asc"
  | "modelName-asc"
  | "modelName-desc";

export type GroupByOption = "none" | "company" | "openSourceStatus" | "tag";

export interface ModelFilters {
  searchQuery: string;
  selectedCompanies: string[];
  selectedTags: string[];
  selectedOpenSourceStatus: string[];
  verifiedAt?: string;
  minContextWindow?: number;
  maxContextWindow?: number;
}
