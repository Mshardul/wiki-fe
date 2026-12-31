import { defineConfig } from "vitest/config";

// Pipeline-heavy tests share one worker so Shiki's getSingletonHighlighter cold-starts once.
const PIPELINE_TESTS = [
  "lib/content/pipeline.test.ts",
  "lib/content/plugins/**/*.test.ts",
  "lib/content/get-article.test.ts",
  "app/article.test.tsx",
  "tests/content/math-equivalence.test.ts",
];

const DOM_TESTS = [
  "components/**/*.test.{ts,tsx}",
  "lib/{storage,reader,pwa,search,auth}/**/*.test.ts",
  "lib/{toast,api,hotkeys}.test.ts",
];

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["tests/setup-dom.ts"],
    pool: "forks",
    reporters: ["dot"],
    testTimeout: 60_000,
    // Root-only option; the content project's corpus build is slow to tear down
    teardownTimeout: 180_000,
    coverage: {
      provider: "v8",
      include: ["lib/**", "components/**"],
      exclude: ["**/*.test.{ts,tsx}"],
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: [
            "lib/**/*.test.ts",
            "app/**/*.test.{ts,tsx}",
            "tests/content/equivalence.test.ts",
          ],
          exclude: [...PIPELINE_TESTS, ...DOM_TESTS],
        },
      },
      {
        extends: true,
        test: {
          name: "unit-dom",
          environment: "jsdom",
          include: DOM_TESTS,
        },
      },
      {
        extends: true,
        test: {
          name: "pipeline",
          include: PIPELINE_TESTS,
          fileParallelism: false,
          isolate: false,
          // A project with its own worker count needs its own run group
          sequence: { groupOrder: 1 },
        },
      },
      {
        extends: true,
        test: {
          name: "content",
          include: ["tests/content/artifacts.test.ts"],
          globalSetup: ["tests/content/global-setup.ts"],
          fileParallelism: false,
          hookTimeout: 600_000,
          sequence: { groupOrder: 2 },
        },
      },
    ],
  },
});
