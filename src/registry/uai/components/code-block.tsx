"use client";

import { cva } from "class-variance-authority";
import { Check, Copy, File, SquareTerminal, TriangleAlert, WrapText } from "lucide-react";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Toggle, toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/uai-utils";

export const CODE_BLOCK_VARIANTS = ["card", "plain", "terminal"] as const;
export type CodeBlockVariant = (typeof CODE_BLOCK_VARIANTS)[number];
export type CodeBlockCopyState = "idle" | "copied" | "failed";

export type CodeBlockProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  variant?: CodeBlockVariant;
  /** The selected tab. Pair with `CodeBlockTab` and `CodeBlockContent` values. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether long lines wrap instead of scrolling. */
  wrap?: boolean;
  defaultWrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  /** Called with the copied text after a successful copy. */
  onCodeCopy?: (code: string) => void;
};

type CodeSource = { read: () => string; select: () => void };
type CodeBlockContextValue = {
  id: string;
  variant: CodeBlockVariant;
  value: string;
  select: (value: string) => void;
  wrap: boolean;
  setWrap: (wrap: boolean) => void;
  copyState: CodeBlockCopyState;
  copy: (messages: { copied: string; failed: string }) => Promise<void>;
  register: (value: string, source: CodeSource) => () => void;
  filenameMounted: boolean;
  setFilenameMounted: (mounted: boolean) => void;
};

const CodeBlockContext = createContext<CodeBlockContextValue | null>(null);
function useCodeBlock(part: string) {
  const context = useContext(CodeBlockContext);
  if (!context) throw new Error(`${part} must be used within CodeBlock`);
  return context;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const codeBlockVariants = cva(
  "group/code-block @container/code-block grid min-w-0 text-[13px]/[18px] text-foreground",
  {
    variants: {
      variant: {
        card: "gap-0 rounded-[14px] border bg-card p-1",
        plain: "gap-2 bg-transparent",
        terminal: "gap-0 overflow-hidden rounded-[14px] border bg-background",
      },
    },
  },
);

export function CodeBlock({
  variant = "card",
  value,
  defaultValue = "",
  onValueChange,
  wrap,
  defaultWrap = false,
  onWrapChange,
  onCodeCopy,
  className,
  children,
  ...props
}: CodeBlockProps) {
  const id = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalWrap, setInternalWrap] = useState(defaultWrap);
  const [copyState, setCopyState] = useState<CodeBlockCopyState>("idle");
  const [message, setMessage] = useState("");
  const [filenameMounted, setFilenameMounted] = useState(false);
  const sources = useRef(new Map<string, CodeSource>());
  const current = value ?? internalValue;
  const wrapping = wrap ?? internalWrap;

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(
      () => setCopyState("idle"),
      copyState === "copied" ? 2000 : 4000,
    );
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const select = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };
  const setWrap = (next: boolean) => {
    if (wrap === undefined) setInternalWrap(next);
    onWrapChange?.(next);
  };
  const register = useCallback((key: string, source: CodeSource) => {
    sources.current.set(key, source);
    return () => {
      if (sources.current.get(key) === source) sources.current.delete(key);
    };
  }, []);
  const copy = async (messages: { copied: string; failed: string }) => {
    const source = sources.current.get(current) ?? sources.current.get("");
    if (!source) return;
    const text = source.read();
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      setMessage(messages.copied);
      onCodeCopy?.(text);
    } catch {
      // Without clipboard access, select the code so a keyboard copy still works.
      source.select();
      setCopyState("failed");
      setMessage(messages.failed);
    }
  };

  return (
    <CodeBlockContext.Provider
      value={{
        id,
        variant,
        value: current,
        select,
        wrap: wrapping,
        setWrap,
        copyState,
        copy,
        register,
        filenameMounted,
        setFilenameMounted,
      }}
    >
      <div
        data-slot="code-block"
        data-variant={variant}
        className={cn(codeBlockVariants({ variant }), className)}
        {...props}
      >
        {children}
        <span role="status" className="sr-only">
          {message}
        </span>
      </div>
    </CodeBlockContext.Provider>
  );
}

const codeBlockHeaderVariants = cva("flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1", {
  variants: {
    variant: {
      card: "min-h-9 py-0.5 pr-0.5 pl-2.5",
      plain: "min-h-7",
      terminal: "min-h-10 border-b bg-card py-1.5 pr-1.5 pl-3",
    },
  },
});

/** The bar above the code: a filename or terminal label, language tabs, and actions. */
export function CodeBlockHeader({ className, children, ...props }: ComponentProps<"div">) {
  const context = useCodeBlock("CodeBlockHeader");
  return (
    <div
      data-slot="code-block-header"
      className={cn(codeBlockHeaderVariants({ variant: context.variant }), className)}
      {...props}
    >
      {context.variant === "terminal" ? (
        <SquareTerminal
          className="size-3.5 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </div>
  );
}

/**
 * The file name. Give it a `value` to show it only while that tab is selected. The code region
 * takes its accessible name from the visible file name.
 */
export function CodeBlockFilename({
  value,
  className,
  children,
  ...props
}: ComponentProps<"span"> & { value?: string }) {
  const context = useCodeBlock("CodeBlockFilename");
  const active = value === undefined || value === context.value;
  const { setFilenameMounted } = context;
  useEffect(() => {
    if (!active) return;
    setFilenameMounted(true);
    return () => setFilenameMounted(false);
  }, [active, setFilenameMounted]);
  if (!active) return null;
  return (
    <span
      data-slot="code-block-filename"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-mono text-[12px]/4 text-muted-foreground",
        className,
      )}
      {...props}
      id={`${context.id}-filename`}
    >
      {context.variant === "terminal" ? null : (
        <File className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
      <span className="truncate">{children}</span>
    </span>
  );
}

/** Pushes the actions that follow it to the end of the header. */
export function CodeBlockActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn("ms-auto flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  );
}

const MOVES: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

/**
 * A single-choice group of languages (or package managers). The options are radio buttons
 * styled like toggle segments, so the selection works the same on Radix and Base UI.
 */
export function CodeBlockTabs({
  "aria-label": label = "Language",
  className,
  onKeyDown,
  ...props
}: ComponentProps<"div">) {
  const context = useCodeBlock("CodeBlockTabs");
  // Arrows move focus and selection together, as in an APG radio group.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const move = MOVES[event.key];
    if (event.defaultPrevented || !move) return;
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]:not(:disabled)"),
    );
    if (options.length === 0) return;
    event.preventDefault();
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const next = options[move(Math.max(index, 0), options.length)];
    next?.focus();
    if (next?.dataset.value) context.select(next.dataset.value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="code-block-tabs"
      className={cn("flex min-w-0 items-center gap-0.5", className)}
      {...props}
      onKeyDown={handleKeyDown}
    />
  );
}

export function CodeBlockTab({
  value,
  onClick,
  className,
  ...props
}: Omit<ComponentProps<"button">, "value"> & { value: string }) {
  const context = useCodeBlock("CodeBlockTab");
  const checked = context.value === value;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a segment button in a radio group; ToggleGroupItem renders the same role="radio" button.
    <button
      role="radio"
      aria-checked={checked}
      data-slot="code-block-tab"
      data-state={checked ? "on" : "off"}
      className={cn(
        toggleVariants(),
        "h-6 min-w-0 shrink-0 cursor-pointer rounded-full border-0 px-2.5 text-[12px]/4 font-medium text-subtle-foreground transition-[color,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-muted/60 hover:text-foreground focus-visible:z-10 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] aria-checked:bg-muted aria-checked:text-foreground data-[state=on]:bg-muted data-[state=on]:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100",
        className,
      )}
      {...props}
      type="button"
      data-value={value}
      tabIndex={checked || context.value === "" ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.select(value);
      }}
    />
  );
}

const iconButtonClass =
  "size-7 shrink-0 rounded-full border-0 p-0 text-muted-foreground shadow-none transition-[color,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] hover:bg-accent hover:text-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.94] dark:hover:bg-accent motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-3.5";

/** A pressed toggle that wraps long lines instead of scrolling them. */
export function CodeBlockWrapToggle({
  "aria-label": label = "Wrap lines",
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Toggle>, "pressed" | "defaultPressed" | "onPressedChange">) {
  const context = useCodeBlock("CodeBlockWrapToggle");
  return (
    <Toggle
      data-slot="code-block-wrap-toggle"
      aria-label={label}
      className={cn(
        iconButtonClass,
        "min-w-0 aria-pressed:bg-accent aria-pressed:text-foreground data-[state=on]:bg-accent data-[state=on]:text-foreground data-pressed:bg-accent data-pressed:text-foreground",
        className,
      )}
      {...props}
      type="button"
      pressed={context.wrap}
      onPressedChange={(pressed: boolean) => context.setWrap(pressed)}
    >
      {children ?? <WrapText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />}
    </Toggle>
  );
}

const codeBlockCopyVariants = cva(
  "shrink-0 gap-1.5 rounded-full border-0 py-0 font-medium shadow-none transition-[color,background-color,scale] duration-[120ms,120ms,140ms] ease-[ease-out,ease-out,cubic-bezier(0.23,1,0.32,1)] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        card: "h-7 bg-secondary px-2.5 text-[12.5px] text-foreground hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] has-[>svg]:px-2.5",
        plain: "",
        terminal:
          "h-7 bg-transparent px-2.5 text-[12.5px] text-muted-foreground hover:bg-accent hover:text-foreground has-[>svg]:px-2.5 dark:hover:bg-accent",
      },
      state: {
        idle: "",
        copied:
          "bg-success/14 text-success-ink hover:bg-success/14 hover:text-success-ink dark:hover:bg-success/14",
        failed:
          "bg-destructive/14 text-destructive-ink hover:bg-destructive/14 hover:text-destructive-ink dark:hover:bg-destructive/14",
      },
    },
  },
);

const swapIcon =
  "size-3.5 animate-in duration-200 ease-out-quint fade-in-0 zoom-in-50 motion-reduce:animate-none";

/**
 * Copies the selected tab's code. The labels share one grid cell, so the button keeps its width
 * when the label changes. The result is announced, and a failed copy selects the code instead.
 * The plain variant shows the icon only.
 */
export function CodeBlockCopy({
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Failed",
  copiedMessage = "Code copied to clipboard",
  failedMessage = "Couldn’t copy the code. It is selected, so press Ctrl+C or Command+C to copy it.",
  onClick,
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "children"> & {
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  copiedMessage?: string;
  failedMessage?: string;
}) {
  const context = useCodeBlock("CodeBlockCopy");
  const state = context.copyState;
  const iconOnly = context.variant === "plain";
  const icon =
    state === "copied" ? (
      <Check key="copied" className={swapIcon} strokeWidth={2.2} aria-hidden="true" />
    ) : state === "failed" ? (
      <TriangleAlert key="failed" className={swapIcon} strokeWidth={2} aria-hidden="true" />
    ) : (
      <Copy key="copy" className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
    );
  const labels = [
    ["idle", label],
    ["copied", copiedLabel],
    ["failed", failedLabel],
  ] as const;
  return (
    <Button
      variant={iconOnly ? "ghost" : "secondary"}
      data-slot="code-block-copy"
      data-state={state}
      aria-label={iconOnly ? `${label} code` : undefined}
      className={cn(
        iconOnly ? iconButtonClass : codeBlockCopyVariants({ variant: context.variant }),
        codeBlockCopyVariants({ state }),
        className,
      )}
      {...props}
      type="button"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented)
          void context.copy({ copied: copiedMessage, failed: failedMessage });
      }}
    >
      {icon}
      {iconOnly ? null : (
        <span className="grid [&>*]:[grid-area:1/1]">
          {labels.map(([key, text]) => (
            <span
              key={key}
              className={cn(state !== key && "invisible")}
              aria-hidden={state !== key}
            >
              {text}
              {key === "idle" ? <span className="sr-only"> code</span> : null}
            </span>
          ))}
        </span>
      )}
    </Button>
  );
}

const codeBlockContentVariants = cva("min-w-0 font-mono text-[12.5px]/5", {
  variants: {
    variant: {
      card: "rounded-[10px] bg-background",
      plain: "rounded-xl bg-muted",
      terminal: "rounded-none bg-transparent",
    },
  },
});
// The fade masks only the scroller, so the well keeps its fill and corners at a hidden edge.
const codeBlockScrollClass =
  "m-0 overflow-auto rounded-[inherit] py-3 font-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring focus-visible:outline-solid data-overflow-start:[mask-image:linear-gradient(to_right,transparent,black_24px)] data-overflow-end:[mask-image:linear-gradient(to_left,transparent,black_24px)] data-overflow-start:data-overflow-end:[mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]";

/** Fades whichever horizontal edge still hides code. */
function useScrollEdges(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const max = element.scrollWidth - element.clientWidth;
      element.toggleAttribute("data-overflow-start", element.scrollLeft > 1);
      element.toggleAttribute("data-overflow-end", element.scrollLeft < max - 1);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    observer?.observe(element);
    if (element.firstElementChild) observer?.observe(element.firstElementChild);
    return () => {
      element.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [ref]);
}

/** Collapses 1-based line numbers into ranges, such as "3–5, 9". */
function formatLines(lines: readonly number[]) {
  const sorted = [...new Set(lines)].sort((a, b) => a - b);
  const ranges: string[] = [];
  for (let index = 0; index < sorted.length; index += 1) {
    const start = sorted[index] as number;
    let end = start;
    while (sorted[index + 1] === end + 1) {
      end += 1;
      index += 1;
    }
    ranges.push(start === end ? `${start}` : `${start}–${end}`);
  }
  return ranges.join(", ");
}

function splitLines(code: string) {
  return code.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
}

export type CodeBlockContentProps = Omit<ComponentProps<"div">, "children"> & {
  /** The tab this code belongs to. Leave it out when the block has one file. */
  value?: string;
  /**
   * The source as plain text. It renders one line per row, and it is what Copy writes.
   * With pre-highlighted `children`, pass the same source here so Copy stays exact.
   */
  code?: string;
  /** The language name, such as "tsx" or "bash", exposed as `data-language`. */
  language?: string;
  /** 1-based lines to emphasize, for the plain-text `code` path. */
  highlightLines?: readonly number[];
  /** Number the lines. On by default, except in the terminal variant. */
  lineNumbers?: boolean;
  /**
   * The terminal prompt. In the terminal variant, plain-text lines that start with it are
   * commands: the prompt is drawn but not copied, and the other lines read as output.
   */
  prompt?: string;
  /** Pre-highlighted lines, usually one `CodeBlockLine` per line (see Shiki below). */
  children?: ReactNode;
};

/**
 * The code well and its scrolling region. The region is keyboard focusable so long lines can
 * scroll with the arrow keys; `aria-label` names it when there is no visible filename.
 *
 * Plain text: pass `code`. Each line becomes a `CodeBlockLine`, and `highlightLines` marks lines.
 *
 * Pre-highlighted: Code Block ships no highlighter. Tokenize in your app (on the server, or
 * wherever your highlighter runs), render one `CodeBlockLine` per line, and pass the same source
 * as `code` so Copy writes it exactly. Line numbers, highlights, wrapping, and copy then work as
 * they do for plain text. With Shiki:
 *
 * ```tsx
 * const { tokens } = await codeToTokens(source, { lang: "ts", theme: "github-dark" });
 * <CodeBlockContent code={source} language="ts">
 *   {tokens.map((line, index) => (
 *     <CodeBlockLine key={index} highlighted={index === 2}>
 *       {line.map((token, offset) => (
 *         <span key={offset} style={{ color: token.color }}>{token.content}</span>
 *       ))}
 *     </CodeBlockLine>
 *   ))}
 * </CodeBlockContent>
 * ```
 *
 * Without `code`, Copy reads the rendered line text (only prompted lines in the terminal variant).
 * Pass one element per line; HTML that already contains its own `<pre>` should be unwrapped first.
 */
export function CodeBlockContent({
  value,
  code,
  language,
  highlightLines = [],
  lineNumbers,
  prompt = "$",
  "aria-label": ariaLabel,
  className,
  style,
  children,
  ...props
}: CodeBlockContentProps) {
  const context = useCodeBlock("CodeBlockContent");
  const active = value === undefined || value === context.value;
  const scrollRef = useRef<HTMLPreElement>(null);
  const codeRef = useRef<HTMLElement>(null);
  const terminal = context.variant === "terminal";
  const numbered = lineNumbers ?? !terminal;
  const lines = code === undefined || children !== undefined ? null : splitLines(code);
  const [measured, setMeasured] = useState<{ count: number; highlighted: number[] }>();
  const { register } = context;

  useScrollEdges(scrollRef);

  // Pre-highlighted children: count the rendered lines for the gutter and the description.
  useIsomorphicLayoutEffect(() => {
    if (lines || !codeRef.current) return;
    const rows = Array.from(
      codeRef.current.querySelectorAll<HTMLElement>('[data-slot="code-block-line"]'),
    );
    const highlighted = rows.flatMap((row, index) =>
      row.hasAttribute("data-highlighted") ? [index + 1] : [],
    );
    setMeasured((previous) =>
      previous?.count === rows.length && previous.highlighted.join() === highlighted.join()
        ? previous
        : { count: rows.length, highlighted },
    );
  });

  useEffect(() => {
    if (!active) return;
    return register(value ?? "", {
      read: () => {
        const isCommand = (line: string) => line === prompt || line.startsWith(`${prompt} `);
        if (code !== undefined) {
          if (!terminal) return code;
          const commands = splitLines(code).filter(isCommand);
          return commands.length
            ? commands.map((line) => line.slice(prompt.length).trimStart()).join("\n")
            : code;
        }
        const element = codeRef.current;
        if (!element) return "";
        const rows = Array.from(
          element.querySelectorAll<HTMLElement>('[data-slot="code-block-line"]'),
        );
        if (rows.length === 0) return element.textContent ?? "";
        const prompted = rows.filter((row) => row.hasAttribute("data-prompt"));
        return (terminal && prompted.length ? prompted : rows)
          .map((row) => row.querySelector("[data-code-block-text]")?.textContent ?? "")
          .join("\n");
      },
      select: () => {
        const element = codeRef.current;
        const selection = typeof window === "undefined" ? null : window.getSelection();
        if (!element || !selection) return;
        selection.selectAllChildren(element);
      },
    });
  }, [active, code, prompt, register, terminal, value]);

  if (!active) return null;

  const count = lines?.length ?? measured?.count ?? 0;
  const highlighted = lines
    ? highlightLines.filter((line) => line <= lines.length)
    : (measured?.highlighted ?? []);
  const descriptionId = `${context.id}-highlighted-${value ?? "code"}`;
  const labelledBy =
    ariaLabel === undefined && context.filenameMounted ? `${context.id}-filename` : undefined;
  const gutter = Math.max(2, String(count).length);

  return (
    <div
      data-slot="code-block-content"
      data-language={language}
      className={cn(codeBlockContentVariants({ variant: context.variant }), className)}
      style={{ "--code-block-gutter": `${gutter}ch`, ...style } as CSSProperties}
      {...props}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: the region is the <pre> itself, so whitespace and copy stay native. */}
      <pre
        ref={scrollRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard.
        tabIndex={0}
        role="region"
        aria-label={labelledBy ? undefined : (ariaLabel ?? (terminal ? "Terminal" : "Code"))}
        aria-labelledby={labelledBy}
        aria-describedby={highlighted.length ? descriptionId : undefined}
        className={codeBlockScrollClass}
      >
        <code
          ref={codeRef}
          data-line-numbers={numbered ? "" : undefined}
          data-wrap={context.wrap ? "" : undefined}
          className={cn(
            "group/code grid min-w-full font-[inherit] text-foreground [counter-reset:line]",
            context.wrap ? "w-full wrap-anywhere whitespace-pre-wrap" : "w-max whitespace-pre",
          )}
        >
          {lines
            ? lines.map((line, index) => {
                const isCommand = terminal && (line === prompt || line.startsWith(`${prompt} `));
                return (
                  <CodeBlockLine
                    // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional.
                    key={index}
                    highlighted={highlightLines.includes(index + 1)}
                    prompt={isCommand ? prompt : undefined}
                    output={terminal && !isCommand}
                  >
                    {isCommand ? line.slice(prompt.length).trimStart() : line}
                  </CodeBlockLine>
                );
              })
            : children}
        </code>
      </pre>
      {highlighted.length ? (
        <span id={descriptionId} className="sr-only">
          {`Highlighted ${highlighted.length === 1 ? "line" : "lines"} ${formatLines(highlighted)}`}
        </span>
      ) : null}
    </div>
  );
}

export type CodeBlockLineProps = ComponentProps<"span"> & {
  /** Emphasize this line. */
  highlighted?: boolean;
  /** Draw a terminal prompt before the line. The prompt is not copied or read aloud. */
  prompt?: string;
  /** Mark the line as command output, in muted ink. */
  output?: boolean;
};

/**
 * One line of code. `CodeBlockContent` renders these from plain text; render them yourself to
 * pass pre-highlighted tokens. Numbers come from a CSS counter, so they are never copied.
 */
export function CodeBlockLine({
  highlighted = false,
  prompt,
  output = false,
  className,
  children,
  ...props
}: CodeBlockLineProps) {
  return (
    <span
      data-slot="code-block-line"
      data-highlighted={highlighted ? "" : undefined}
      data-prompt={prompt === undefined ? undefined : ""}
      data-output={output ? "" : undefined}
      className={cn(
        "flex min-h-5 px-4 [counter-increment:line]",
        "group-data-line-numbers/code:before:me-4 group-data-line-numbers/code:before:inline-block group-data-line-numbers/code:before:w-(--code-block-gutter) group-data-line-numbers/code:before:shrink-0 group-data-line-numbers/code:before:text-end group-data-line-numbers/code:before:text-subtle-foreground group-data-line-numbers/code:before:tabular-nums group-data-line-numbers/code:before:select-none group-data-line-numbers/code:before:content-[counter(line)_/_'']",
        "data-highlighted:bg-foreground/6 data-highlighted:shadow-[inset_2px_0_0_var(--muted-foreground)] data-highlighted:before:text-foreground",
        output && "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {prompt === undefined ? null : (
        <span aria-hidden="true" className="me-2 shrink-0 text-subtle-foreground select-none">
          {prompt}
        </span>
      )}
      <span data-code-block-text="" className="min-w-0 flex-1">
        {children}
      </span>
    </span>
  );
}
