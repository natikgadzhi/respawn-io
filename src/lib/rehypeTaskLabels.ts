import type { Root } from "hast";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";

// GFM renders task-list checkboxes without an accessible name.
const rehypeTaskLabels: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node) => {
    if (node.tagName !== "input" || node.properties.type !== "checkbox") return;
    node.properties.ariaLabel = node.properties.checked ? "Done" : "Not done";
  });
};

export default rehypeTaskLabels;
