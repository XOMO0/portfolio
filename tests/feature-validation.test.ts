import test from "node:test";
import assert from "node:assert/strict";
import { parseProjectFeaturePayload, parseResumeCustomSections } from "../src/lib/feature-validation";

const clientId = "a8fa5d53-80b3-41e0-a066-4281f1141bb0";
const serverId = "6d398d3f-3925-413e-a157-5837447d3e72";
const edgeId = "a34f40d1-546a-4273-9d7b-c37968c34d90";
const stepId = "cae4d2e0-3654-4c61-bd83-b3ee18a42e37";
const nodeA = { id: clientId, title: "Frontend", category: "frontend", description: "User interface", technology: "Next.js", x: 40, y: 90 };
const nodeB = { id: serverId, title: "API", category: "backend", description: "Application service", technology: "FastAPI", x: 260, y: 90 };
const edge = { id: edgeId, source: clientId, target: serverId, label: "HTTPS", description: "Submits a request" };
const step = { id: stepId, title: "Submit form", description: "The user submits a validated form." };
const parse = (overrides: Partial<{ nodes: unknown; edges: unknown; steps: unknown; animationPreset: string }> = {}) => parseProjectFeaturePayload({
  nodes: JSON.stringify(overrides.nodes ?? [nodeA, nodeB]),
  edges: JSON.stringify(overrides.edges ?? [edge]),
  steps: JSON.stringify(overrides.steps ?? [step]),
  animationPreset: overrides.animationPreset ?? "fade",
});

test("accepts a connected, bounded architecture and verified walkthrough", () => {
  const result = parse();
  assert.ok(result);
  assert.equal(result.nodes.length, 2);
  assert.equal(result.edges[0].source, clientId);
  assert.equal(result.steps[0].title, "Submit form");
});

test("accepts empty feature arrays for projects without a diagram or walkthrough", () => {
  const result = parse({ nodes: [], edges: [], steps: [] });
  assert.ok(result);
  assert.equal(result.animationPreset, "fade");
});

test("rejects malformed JSON and invalid node categories or positions", () => {
  assert.equal(parseProjectFeaturePayload({ nodes: "{", edges: "[]", steps: "[]", animationPreset: "fade" }), null);
  assert.equal(parse({ nodes: [{ ...nodeA, category: "made-up" }], edges: [], steps: [] }), null);
  assert.equal(parse({ nodes: [{ ...nodeA, x: 900 }], edges: [], steps: [] }), null);
});

test("rejects duplicate node IDs and dangling or self-connected edges", () => {
  assert.equal(parse({ nodes: [nodeA, { ...nodeB, id: clientId }], edges: [], steps: [] }), null);
  assert.equal(parse({ edges: [{ ...edge, target: stepId }], steps: [] }), null);
  assert.equal(parse({ edges: [{ ...edge, target: clientId }], steps: [] }), null);
});

test("accepts supported video hosts and rejects arbitrary embed URLs", () => {
  assert.ok(parse({ steps: [{ ...step, video_url: "https://youtu.be/dQw4w9WgXcQ" }] }));
  assert.equal(parse({ steps: [{ ...step, video_url: "https://example.com/watch?v=123" }] }), null);
});

test("rejects unsupported animation presets", () => {
  assert.equal(parse({ animationPreset: "spin" }), null);
});

test("validates custom resume sections and preserves admin ordering and visibility", () => {
  const sections = [{ id: stepId, title: "Additional Work", content: "Verified details only.", visible: false, sort_order: 0 }];
  assert.deepEqual(parseResumeCustomSections(JSON.stringify(sections)), sections);
  assert.equal(parseResumeCustomSections(JSON.stringify([{ ...sections[0], title: "" }])), null);
  assert.equal(parseResumeCustomSections(JSON.stringify([sections[0], sections[0]])), null);
});
