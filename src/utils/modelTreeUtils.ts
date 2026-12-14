/**
 * 模型树形结构工具函数
 * 将扁平的模型列表转换为树形结构
 */

import { AIModel } from "../types/model";

export interface TreeNode {
  id: string;
  name: string;
  type: "company" | "status" | "model" | "submodel";
  count?: number;
  model?: AIModel;
  children?: TreeNode[];
  country?: string;
}

/**
 * 构建树形结构
 * 结构：公司 -> 开源状态 -> 父模型 -> 子模型
 */
export const buildModelTree = (models: AIModel[]): TreeNode[] => {
  // 按公司分组
  const companyMap = new Map<string, AIModel[]>();

  models.forEach((model) => {
    if (!companyMap.has(model.company)) {
      companyMap.set(model.company, []);
    }
    companyMap.get(model.company)!.push(model);
  });

  // 构建树形结构
  const tree: TreeNode[] = [];

  companyMap.forEach((companyModels, companyName) => {
    // 按开源状态分组
    const statusMap = new Map<string, AIModel[]>();

    companyModels.forEach((model) => {
      if (!statusMap.has(model.openSourceStatus)) {
        statusMap.set(model.openSourceStatus, []);
      }
      statusMap.get(model.openSourceStatus)!.push(model);
    });

    // 构建开源状态节点
    const statusNodes: TreeNode[] = [];

    statusMap.forEach((statusModels, status) => {
      // 先为真实型号建索引，再挂接各代版本，避免第三代的父项重复显示成空分组。
      const nodes = new Map<string, TreeNode>();
      const modelNodes: TreeNode[] = [];
      const makeNode = (name: string, model?: AIModel): TreeNode => ({
        id: JSON.stringify([companyName, status, name]),
        name,
        type: "model",
        model,
      });
      for (const model of statusModels) {
        nodes.set(model.modelName, makeNode(model.modelName, model));
      }
      for (const model of statusModels) {
        const node = nodes.get(model.modelName)!;
        if (!model.parent || model.parent === model.modelName) {
          modelNodes.push(node);
          continue;
        }
        // 系列名或筛选后缺失的父项只保留分组，不将其计入模型数。
        let parent = nodes.get(model.parent);
        if (!parent) {
          parent = makeNode(model.parent);
          nodes.set(model.parent, parent);
          modelNodes.push(parent);
        }
        node.type = "submodel";
        if (!parent.children) parent.children = [];
        parent.children.push(node);
        parent.count = parent.children.length;
      }

      statusNodes.push({
        id: `${companyName}-${status}`,
        name: status,
        type: "status",
        count: statusModels.length, // 该开源/闭源分类下的所有模型数量
        children: modelNodes,
      });
    });

    tree.push({
      id: companyName,
      name: companyName,
      type: "company",
      count: companyModels.length,
      children: statusNodes,
      country: companyModels[0].country,
    });
  });

  // 按公司名称排序
  return tree.sort((a, b) => a.name.localeCompare(b.name));
};
