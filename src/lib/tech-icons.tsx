import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Bot,
  Boxes,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Eye,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  LineChart,
  Lock,
  PieChart,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Terminal,
  Workflow,
} from "lucide-react";
import { createElement } from "react";

const TECH_ICON_RULES: Array<[RegExp, LucideIcon]> = [
  [/python/i, Terminal],
  [/sql|sqlite|postgres|supabase|pgvector|database/i, Database],
  [/pytorch|tensorflow|scikit|mlflow|machine learning|regression|gradient|random forest|model/i, BrainCircuit],
  [/opencv|vision|face|retina|arcface|detection|image/i, Eye],
  [/power\s*bi|dax|tableau|analytics|visualization/i, BarChart3],
  [/exploratory|chart|metrics/i, LineChart],
  [/pie|dashboard/i, PieChart],
  [/flutter|dart|mobile|android|ios/i, Smartphone],
  [/riverpod|redux|state|layers/i, Layers],
  [/git(hub)?\s*actions|ci\/cd|workflow|pipeline/i, Workflow],
  [/\bgit\b/i, GitBranch],
  [/fastapi|api|rest|graphql|node|express|server/i, Server],
  [/next(\.js)?|react|typescript|javascript|html|css|tailwind|web/i, Globe],
  [/streamlit|app|ui/i, Boxes],
  [/ai|llm|agent|nlp|bot/i, Bot],
  [/cpu|onnx|hardware|cuda/i, Cpu],
  [/test|static analysis|lint|qa|security|auth|rls/i, ShieldCheck],
  [/licens|encrypt|lock/i, Lock],
  [/docker|container/i, FileCode2],
  [/track|monitor|experiment/i, Activity],
  [/code|software/i, Code2],
  [/spark|generative/i, Sparkles],
];

export function getTechIcon(name: string): LucideIcon {
  for (const [pattern, Icon] of TECH_ICON_RULES) {
    if (pattern.test(name)) return Icon;
  }
  return Tag;
}

export function TechChip({
  name,
  className = "",
  size = 13,
}: {
  name: string;
  className?: string;
  size?: number;
}) {
  return (
    <span className={`ui-tech-chip ${className}`.trim()}>
      {createElement(getTechIcon(name), { size, strokeWidth: 1.5, "aria-hidden": true })}
      <span>{name}</span>
    </span>
  );
}
