import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const workspaceDir = "E:\\GithubProgram\\AgroAgentOS";
const SKILL_DIR = "C:\\Users\\WangJH\\.codex\\plugins\\cache\\openai-primary-runtime\\presentations\\26.904.11930\\skills\\presentations";
const RUNTIME_PYTHON = "C:\\Users\\WangJH\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe";
process.env.RUNTIME_NODE_MODULES = "C:\\Users\\WangJH\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\node\\node_modules";
const buildDir = path.join(workspaceDir, "docs", "presentation-assets", ".pptx-build");
const FINAL_PPTX = path.join(workspaceDir, "docs", "presentation-assets", "pptx", "agroagentos-technical-route-editable-v4.pptx");
const { resolvePresentationFont, finalizePresentation } = await import(
  pathToFileURL(path.join(SKILL_DIR, "container_tools", "artifact_tool_utils.mjs")).href,
);

await fs.mkdir(buildDir, { recursive: true });
await fs.mkdir(path.dirname(FINAL_PPTX), { recursive: true });
const font = resolvePresentationFont({ fontFamily: "Microsoft YaHei" });
const pres = Presentation.create({ slideSize: { width: 1920, height: 1080 } });
const slide = pres.slides.add();
slide.background.fill = "#FFFFFF";

const C = {
  ink: "#17241D",
  text: "#35443B",
  muted: "#65746A",
  green: "#285C43",
  greenLine: "#356451",
  pale: "#F8FAF8",
  paleStrong: "#F1F7F2",
  border: "#AEBDB2",
  divider: "#D9E1DB",
  feedback: "#7D9188",
};

function rect(name, x, y, w, h, { fill = "#FFFFFF", stroke = C.border, sw = 1.8, radius = 0 } = {}) {
  return slide.shapes.add({
    geometry: "rect", name,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: "solid", fill: stroke, width: sw },
    ...(radius ? { borderRadius: radius } : {}),
  });
}

function text(name, value, x, y, w, h, size, {
  color = C.text, bold = false, align = "left", valign = "middle",
} = {}) {
  const s = slide.shapes.add({
    geometry: "textbox", name,
    position: { left: x, top: y, width: w, height: h },
    fill: "none", line: { fill: "none", width: 0 },
  });
  s.text = value;
  s.text.style = {
    typeface: font, fontSize: size, color, bold,
    alignment: align, verticalAlignment: valign,
    autoFit: "none", wrap: "none",
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
  };
  return s;
}

function rule(name, x1, y1, x2, y2, { color = C.divider, width = 1.5, dashed = false } = {}) {
  if (x1 !== x2 && y1 !== y2) throw new Error(`Only horizontal and vertical rules are supported: ${name}`);
  return slide.shapes.add({
    geometry: "line", name,
    position: { left: Math.min(x1, x2), top: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) },
    fill: "none",
    line: { style: dashed ? "dashed" : "solid", fill: color, width },
  });
}

function arrow(name, from, to, fromSide = "right", toSide = "left", opts = {}) {
  const connector = slide.shapes.connect(from, to, {
    kind: opts.kind ?? "straight", fromSide, toSide,
    line: { style: opts.dashed ? "dashed" : "solid", fill: opts.color ?? C.greenLine, width: opts.width ?? 2.2 },
    tail: { type: "arrow", width: "med", length: "med" },
  });
  connector.bringToFront();
  return connector;
}

function upArrowTip(name, x, y) {
  return slide.shapes.add({
    geometry: "triangle", name,
    position: { left: x, top: y, width: 14, height: 10 },
    fill: C.feedback,
    line: { fill: "none", width: 0 },
  });
}

// Figure heading.
text("标题", "AgroAgentOS 智农协同平台技术路线图", 80, 46, 1700, 62, 45, { color: C.ink, bold: true });
text("副标题", "以 LangGraph 为决策主线，结合混合检索与工具调用，形成可迭代的农业问题求解流程", 82, 112, 1710, 35, 21, { color: C.muted });
rule("标题分隔线", 80, 161, 1840, 161, { color: "#9FB2A5" });

text("阶段1", "01  需求输入", 80, 193, 280, 35, 20, { color: C.green, bold: true });
text("阶段2", "02  多智能体决策流程", 398, 193, 560, 35, 20, { color: C.green, bold: true });
text("阶段4", "04  决策输出", 1569, 193, 271, 35, 20, { color: C.green, bold: true });

// Input and output panels.
const input = rect("需求输入框", 80, 250, 256, 382, { radius: 8 });
rect("输入框标题线", 80, 250, 256, 9, { fill: C.green, stroke: C.green, sw: 0 });
text("农业问题标题", "农业问题", 108, 279, 210, 42, 25, { color: C.ink, bold: true });
text("病虫害识别", "病虫害识别", 108, 335, 210, 30, 20);
text("种植与管理咨询", "种植与管理咨询", 108, 376, 210, 30, 20);
text("行情与经营分析", "行情与经营分析", 108, 417, 210, 30, 20);
rule("输入内容分隔线", 108, 472, 308, 472);
text("交互入口标题", "交互入口", 108, 488, 210, 42, 25, { color: C.ink, bold: true });
text("前端", "React Web 前端", 108, 538, 210, 28, 18, { color: C.muted });
text("输入方式", "文本 / 图像 / 流式反馈", 108, 568, 218, 28, 18, { color: C.muted });

const output = rect("决策输出框", 1569, 250, 271, 382, { radius: 8 });
rect("输出框标题线", 1569, 250, 271, 9, { fill: C.green, stroke: C.green, sw: 0 });
text("农业建议标题", "农业决策建议", 1597, 279, 230, 42, 25, { color: C.ink, bold: true });
text("病害诊断", "病害诊断与防治", 1597, 335, 225, 30, 20);
text("种植管理", "种植管理方案", 1597, 376, 225, 30, 20);
text("市场分析", "市场与农场分析", 1597, 417, 225, 30, 20);
rule("输出内容分隔线", 1597, 472, 1812, 472);
text("报告标题", "结构化报告", 1597, 488, 225, 42, 25, { color: C.ink, bold: true });
text("报告要素1", "结论 · 依据", 1597, 538, 225, 28, 18, { color: C.muted });
text("报告要素2", "风险提示 · 行动建议", 1597, 568, 225, 28, 18, { color: C.muted });

// Multi-agent graph frame and four editable nodes.
const graph = rect("多智能体流程框", 391, 250, 1122, 382, { radius: 8 });
rect("流程框标题线", 391, 250, 1122, 9, { fill: C.green, stroke: C.green, sw: 0 });
text("流程说明", "LangGraph 状态图 · Skill Playbook 引导 · 执行过程受安全护栏约束", 423, 276, 1030, 32, 18, { color: C.muted });

function agentNode(key, x, cn, en, line1, line2, highlighted = false) {
  const shape = rect(key + "框", x, 339, 245, 155, {
    fill: highlighted ? C.paleStrong : C.pale,
    stroke: highlighted ? C.greenLine : "#769B80",
    sw: highlighted ? 2.2 : 1.7,
    radius: 6,
  });
  text(key + "中文名", cn, x + 22, 352, 210, 43, 24, { color: C.ink, bold: true });
  text(key + "英文名", en, x + 22, 394, 210, 30, 18, { color: "#587163" });
  rule(key + "内部分隔线", x + 22, 427, x + 223, 427, { color: highlighted ? "#C5D9CA" : "#D6E2D9", width: 1 });
  text(key + "说明1", line1, x + 22, 439, 210, 29, 18, { color: "#46584A" });
  text(key + "说明2", line2, x + 22, 466, 210, 27, 18, { color: "#46584A" });
  return shape;
}
const router = agentNode("技能路由", 423, "技能路由", "Skill Router", "识别问题意图", "匹配农业技能");
const planner = agentNode("任务规划", 696, "任务规划", "Planner", "读取技能 Playbook", "生成多步执行计划");
const executor = agentNode("任务执行", 969, "任务执行", "Executor", "调用知识与工具", "完成当前计划步骤", true);
const replanner = agentNode("结果评估", 1242, "结果评估", "Replanner", "判断是否完成", "调整计划与技能");

arrow("问题进入流程", input, router);
arrow("路由到规划", router, planner);
arrow("规划到执行", planner, executor);
arrow("执行到评估", executor, replanner);
arrow("生成结果", graph, output);

// Feedback paths use native, editable line segments and text labels.
rule("继续执行竖线1", 1364, 494, 1364, 533, { color: C.feedback, width: 1.8 });
rule("继续执行横线", 1364, 533, 1092, 533, { color: C.feedback, width: 1.8 });
rule("继续执行竖线2", 1092, 533, 1092, 505, { color: C.feedback, width: 1.8 });
upArrowTip("继续执行箭头", 1085, 494);
text("继续执行标签", "继续执行", 1138, 505, 150, 30, 18, { color: C.muted });
rule("重新规划竖线1", 1412, 494, 1412, 578, { color: C.feedback, width: 1.8, dashed: true });
rule("重新规划横线", 1412, 578, 819, 578, { color: C.feedback, width: 1.8, dashed: true });
rule("重新规划竖线2", 819, 578, 819, 505, { color: C.feedback, width: 1.8, dashed: true });
upArrowTip("重新规划箭头", 812, 494);
text("重新规划标签", "必要时重新规划 / 切换技能", 924, 547, 380, 28, 18, { color: C.muted });
text("分支注释", "图中实线表示常规循环；虚线表示技能重选后的重新规划分支。", 423, 591, 1070, 27, 16, { color: C.muted });

// Knowledge and tool support.
text("阶段3", "03  知识与工具支撑", 80, 679, 300, 35, 20, { color: C.green, bold: true });
text("支撑说明", "为 Executor 提供依据和实时信息", 80, 718, 290, 32, 18, { color: C.muted });

const rag = rect("RAG知识检索框", 390, 681, 550, 223, { radius: 8 });
text("RAG标题", "农业知识检索（RAG）", 420, 698, 485, 42, 25, { color: C.ink, bold: true });
rule("RAG分隔线", 420, 747, 910, 747);
const ragX = [420, 551, 690, 799];
const ragW = [105, 112, 83, 111];
const ragNames = ["BM25", "Milvus", "RRF", "Reranker"];
for (let i = 0; i < ragX.length; i++) {
  const box = rect(`检索步骤${i + 1}`, ragX[i], 776, ragW[i], 49, { fill: i === 3 ? C.paleStrong : C.pale, stroke: i === 3 ? "#709C7B" : "#B3C7B8", sw: 1.2, radius: 5 });
  text(`检索步骤${i + 1}名称`, ragNames[i], ragX[i] + 2, 781, ragW[i] - 4, 38, 18, { color: "#2C4C39", bold: true, align: "center" });
}
text("RAG说明1", "文档分块与向量化，结合精确匹配与语义检索", 420, 838, 495, 30, 18, { color: C.muted });
text("RAG说明2", "融合排序后返回相关证据", 420, 868, 495, 30, 18, { color: C.muted });
rule("BM25与Milvus", 525, 800, 545, 800, { color: C.feedback, width: 1.5 });
rule("Milvus与RRF", 663, 800, 684, 800, { color: C.feedback, width: 1.5 });
rule("RRF与Reranker", 773, 800, 793, 800, { color: C.feedback, width: 1.5 });

const tools = rect("工具服务框", 969, 681, 544, 223, { radius: 8 });
text("工具服务标题", "工具服务（本地工具 + MCP）", 999, 698, 485, 42, 25, { color: C.ink, bold: true });
rule("工具服务分隔线", 999, 747, 1483, 747);
rect("本地工具框", 999, 776, 210, 49, { fill: C.pale, stroke: "#B3C7B8", sw: 1.2, radius: 5 });
rect("MCP工具框", 1235, 776, 248, 49, { fill: C.paleStrong, stroke: "#709C7B", sw: 1.2, radius: 5 });
text("本地工具", "本地农业工具", 1002, 782, 204, 36, 18, { color: "#2C4C39", bold: true, align: "center" });
text("MCP工具", "MCP 远程工具", 1238, 782, 242, 36, 18, { color: "#2C4C39", bold: true, align: "center" });
text("本地工具说明", "图像分析、市场信息、知识检索等", 999, 838, 480, 30, 18, { color: C.muted });
text("MCP工具说明", "天气、联网搜索等实时服务", 999, 868, 480, 30, 18, { color: C.muted });

// Connect support panels to the graph edge so they remain movable/editable.
arrow("RAG支撑执行", rag, graph, "top", "bottom", { color: C.feedback, width: 1.7, kind: "elbow" });
arrow("工具支撑执行", tools, graph, "top", "bottom", { color: C.feedback, width: 1.7, kind: "elbow" });

// Platform foundation.
rule("平台基础分隔线", 80, 944, 1840, 944, { color: "#B5C3B9" });
text("平台基础标题", "平台基础", 80, 963, 145, 39, 20, { color: C.green, bold: true });
const infra = [
  ["FastAPI 服务层", 258, 220],
  ["多模型接入", 498, 175],
  ["SQLite / MySQL", 701, 230],
  ["Redis", 978, 110],
  ["Milvus", 1110, 135],
  ["鉴权与异常降级", 1301, 265],
];
for (const [label, x, w] of infra) text(`平台基础${label}`, label, x, 963, w, 39, 20);

const candidatePath = path.join(buildDir, "candidate.pptx");
await (await PresentationFile.exportPptx(pres)).save(candidatePath);
const draftPng = await pres.export({ slide, format: "png", scale: 1 });
await fs.writeFile(path.join(buildDir, "draft-preview.png"), new Uint8Array(await draftPng.arrayBuffer()));

const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath: FINAL_PPTX,
  pythonExecutable: RUNTIME_PYTHON,
  integrityValidatorPath: path.join(SKILL_DIR, "container_tools", "inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(SKILL_DIR, "container_tools", "inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "18288000,10287000", "--validate-heading-fit"],
  explicitTotalSlideCount: 1,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  fontPolicy: { basis: "design", families: [font] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(buildDir, "validation-v4.json"),
});

console.log(JSON.stringify({ candidatePath, finalPath: FINAL_PPTX, preview: path.join(buildDir, "draft-preview.png"), result }, null, 2));
