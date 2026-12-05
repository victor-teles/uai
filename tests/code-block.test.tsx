import { afterEach, expect, mock, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CodeBlockPreview } from "@/components/registry/community/code-block-preview";
import {
  CODE_BLOCK_VARIANTS,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopy,
  CodeBlockFilename,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockWrapToggle,
} from "@/registry/uai/components/code-block";

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
});

function mockClipboard(write: (text: string) => Promise<void>) {
  const writeText = mock(write);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

test("ships three structurally distinct variants", () => {
  expect(CODE_BLOCK_VARIANTS).toEqual(["card", "plain", "terminal"]);
  for (const variant of CODE_BLOCK_VARIANTS) {
    const view = render(<CodeBlockPreview variant={variant} />);
    const root = view.container.querySelector('[data-slot="code-block"]');
    expect(root?.getAttribute("data-variant")).toBe(variant);
    const header = view.container.querySelector('[data-slot="code-block-header"]');
    const filename = view.container.querySelector('[data-slot="code-block-filename"]');
    const numbered = view.container.querySelector("code[data-line-numbers]");
    if (variant === "terminal") {
      expect(filename).toBeNull();
      expect(numbered).toBeNull();
      expect(header?.querySelector("svg")).not.toBeNull();
      expect(view.container.querySelectorAll("[data-prompt]").length).toBeGreaterThan(0);
    } else {
      expect(filename?.textContent).toBe("publish.ts");
      expect(numbered).not.toBeNull();
    }
    if (variant === "plain") {
      expect(screen.getByRole("button", { name: "Copy code" }).textContent).toBe("");
    } else {
      expect(root?.className).toContain("rounded-[14px]");
    }
    view.unmount();
  }
});

test("renders plain text as numbered lines with highlights described", () => {
  render(
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockFilename>server.ts</CodeBlockFilename>
      </CodeBlockHeader>
      <CodeBlockContent code={"one\ntwo\nthree\nfour\n"} highlightLines={[2, 3]} />
    </CodeBlock>,
  );
  const region = screen.getByRole("region", { name: "server.ts" });
  expect(region.tabIndex).toBe(0);
  const lines = region.querySelectorAll('[data-slot="code-block-line"]');
  expect(lines).toHaveLength(4);
  expect(Array.from(lines).map((line) => line.hasAttribute("data-highlighted"))).toEqual([
    false,
    true,
    true,
    false,
  ]);
  const description = document.getElementById(region.getAttribute("aria-describedby") ?? "");
  expect(description?.textContent).toBe("Highlighted lines 2–3");
  expect(region.querySelector("code")?.hasAttribute("data-line-numbers")).toBe(true);
});

test("switches tabs with arrow keys and copies the selected source", async () => {
  const user = userEvent.setup();
  const write = mockClipboard(async () => {});
  const onCodeCopy = mock((_code: string) => {});
  render(<CodeBlockPreviewWithCallback onCodeCopy={onCodeCopy} />);
  const ts = screen.getByRole("radio", { name: "TypeScript" });
  const py = screen.getByRole("radio", { name: "Python" });
  expect(screen.getByRole("radiogroup", { name: "Language" })).toBeTruthy();
  expect(ts.getAttribute("aria-checked")).toBe("true");
  expect(py.tabIndex).toBe(-1);
  expect(screen.getByRole("region", { name: "a.ts" })).toBeTruthy();
  ts.focus();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(py);
  expect(py.getAttribute("aria-checked")).toBe("true");
  expect(screen.getByRole("region", { name: "a.py" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  expect(write).toHaveBeenCalledWith("print(1)");
  expect(onCodeCopy).toHaveBeenCalledWith("print(1)");
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toBe("Code copied to clipboard"),
  );
  const copy = screen.getByRole("button", { name: "Copied" });
  expect(copy.getAttribute("data-state")).toBe("copied");
  expect(copy.className).toContain("text-success-ink");
});

function CodeBlockPreviewWithCallback({ onCodeCopy }: { onCodeCopy: (code: string) => void }) {
  return (
    <CodeBlock defaultValue="ts" onCodeCopy={onCodeCopy}>
      <CodeBlockHeader>
        <CodeBlockFilename value="ts">a.ts</CodeBlockFilename>
        <CodeBlockFilename value="py">a.py</CodeBlockFilename>
        <CodeBlockTabs>
          <CodeBlockTab value="ts">TypeScript</CodeBlockTab>
          <CodeBlockTab value="py">Python</CodeBlockTab>
        </CodeBlockTabs>
        <CodeBlockActions>
          <CodeBlockCopy />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value="ts" code="console.log(1)" />
      <CodeBlockContent value="py" code="print(1)" />
    </CodeBlock>
  );
}

test("keeps every copy label in one cell and resets after a delay", async () => {
  mockClipboard(async () => {});
  render(
    <CodeBlock>
      <CodeBlockCopy />
      <CodeBlockContent code="x" />
    </CodeBlock>,
  );
  const button = screen.getByRole("button", { name: "Copy code" });
  const cell = button.querySelector(".grid");
  expect(cell?.className).toContain("[&>*]:[grid-area:1/1]");
  expect(cell?.children).toHaveLength(3);
  const originalSetTimeout = window.setTimeout;
  const timers: Array<() => void> = [];
  // Capture only the 2s reset; testing-library's own short timers still run.
  window.setTimeout = ((callback: () => void, delay?: number) => {
    if (delay !== 2000) return originalSetTimeout(callback, delay);
    timers.push(callback);
    return 0;
  }) as typeof window.setTimeout;
  try {
    await act(async () => button.click());
    await waitFor(() => expect(button.getAttribute("data-state")).toBe("copied"));
    act(() => {
      for (const timer of timers) timer();
    });
    expect(button.getAttribute("data-state")).toBe("idle");
  } finally {
    window.setTimeout = originalSetTimeout;
  }
});

test("shows a failed copy, announces recovery, and selects the code", async () => {
  const user = userEvent.setup();
  mockClipboard(async () => {
    throw new Error("denied");
  });
  render(
    <CodeBlock>
      <CodeBlockCopy />
      <CodeBlockContent code={"let a = 1;\nlet b = 2;"} />
    </CodeBlock>,
  );
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Command+C"));
  const button = screen.getByRole("button", { name: "Failed" });
  expect(button.getAttribute("data-state")).toBe("failed");
  expect(button.className).toContain("text-destructive-ink");
  expect(window.getSelection()?.toString()).toContain("let a = 1;");
});

test("copies only terminal commands, without prompts or output", async () => {
  const user = userEvent.setup();
  const write = mockClipboard(async () => {});
  render(
    <CodeBlock variant="terminal">
      <CodeBlockCopy />
      <CodeBlockContent code={"$ bun add x\ninstalled x\n$ bun run build"} />
    </CodeBlock>,
  );
  const region = screen.getByRole("region", { name: "Terminal" });
  const prompts = region.querySelectorAll('[aria-hidden="true"]');
  expect(Array.from(prompts).map((prompt) => prompt.textContent)).toEqual(["$", "$"]);
  expect(region.querySelector("[data-output]")?.textContent).toBe("installed x");
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  expect(write).toHaveBeenCalledWith("bun add x\nbun run build");
});

test("accepts pre-highlighted lines and copies their text", async () => {
  const user = userEvent.setup();
  const write = mockClipboard(async () => {});
  render(
    <CodeBlock>
      <CodeBlockCopy />
      <CodeBlockContent language="ts" aria-label="Highlighted example">
        <CodeBlockLine>
          <span className="token-keyword">const</span> a = 1;
        </CodeBlockLine>
        <CodeBlockLine highlighted>
          <span className="token-keyword">const</span> b = 2;
        </CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>,
  );
  const region = screen.getByRole("region", { name: "Highlighted example" });
  expect(region.closest("[data-slot=code-block-content]")?.getAttribute("data-language")).toBe(
    "ts",
  );
  await waitFor(() =>
    expect(
      document.getElementById(region.getAttribute("aria-describedby") ?? "")?.textContent,
    ).toBe("Highlighted line 2"),
  );
  await user.click(screen.getByRole("button", { name: "Copy code" }));
  expect(write).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
});

test("wrap is a pressed toggle that switches the white-space mode", async () => {
  const user = userEvent.setup();
  const onWrapChange = mock((_wrap: boolean) => {});
  render(
    <CodeBlock onWrapChange={onWrapChange}>
      <CodeBlockWrapToggle />
      <CodeBlockContent code="a very long line" />
    </CodeBlock>,
  );
  const toggle = screen.getByRole("button", { name: "Wrap lines" });
  const code = screen.getByRole("region", { name: "Code" }).querySelector("code");
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  expect(code?.className).toContain("whitespace-pre");
  expect(code?.className).not.toContain("whitespace-pre-wrap");
  await user.click(toggle);
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(onWrapChange).toHaveBeenCalledWith(true);
  expect(code?.className).toContain("whitespace-pre-wrap");
  expect(code?.hasAttribute("data-wrap")).toBe(true);
});

test("pairs every motion with a reduced-motion fallback and marks every part", () => {
  const view = render(<CodeBlockPreview />);
  for (const slot of [
    "code-block",
    "code-block-header",
    "code-block-filename",
    "code-block-tabs",
    "code-block-tab",
    "code-block-actions",
    "code-block-wrap-toggle",
    "code-block-copy",
    "code-block-content",
    "code-block-line",
  ]) {
    expect(view.container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
  }
  for (const element of view.container.querySelectorAll("[class*='active:scale']")) {
    expect(element.className).toContain("motion-reduce:active:scale-100");
  }
});

test("throws a clear error outside the root", () => {
  const error = console.error;
  console.error = () => {};
  try {
    expect(() => render(<CodeBlockCopy />)).toThrow("CodeBlockCopy must be used within CodeBlock");
    expect(() => render(<CodeBlockContent code="x" />)).toThrow(
      "CodeBlockContent must be used within CodeBlock",
    );
  } finally {
    console.error = error;
  }
});
