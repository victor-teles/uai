"use client";

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopy,
  CodeBlockFilename,
  CodeBlockHeader,
  CodeBlockTab,
  CodeBlockTabs,
  type CodeBlockVariant,
  CodeBlockWrapToggle,
} from "@/components/ui/uai/code-block";

const typescript = `import { Kiln } from "@kiln/sdk";

const kiln = new Kiln({ apiKey: process.env.KILN_API_KEY });

export async function publish(siteId: string) {
  // Purge the CDN so readers see the new build right away, even on pages cached for a week.
  const deploy = await kiln.deploys.create({ siteId, branch: "main", purgeCache: true });
  return deploy.url;
}
`;

const python = `import os
from kiln import Kiln

kiln = Kiln(api_key=os.environ["KILN_API_KEY"])

def publish(site_id: str) -> str:
    # Purge the CDN so readers see the new build right away, even on pages cached for a week.
    deploy = kiln.deploys.create(site_id=site_id, branch="main", purge_cache=True)
    return deploy.url
`;

const install = {
  bun: `$ bun add @kiln/sdk
bun add v1.3.2
installed @kiln/sdk@2.8.0
1 package installed [412.00ms]
$ bunx kiln deploy --prod`,
  npm: `$ npm install @kiln/sdk
added 1 package, and audited 214 packages in 2s
found 0 vulnerabilities
$ npx kiln deploy --prod`,
  pnpm: `$ pnpm add @kiln/sdk
Packages: +1
dependencies:
+ @kiln/sdk 2.8.0
$ pnpm exec kiln deploy --prod`,
};

export function CodeBlockPreview({ variant = "card" }: { variant?: CodeBlockVariant }) {
  if (variant === "terminal") {
    return (
      // The terminal has its own tabs, so it gets its own selection state.
      <CodeBlock key="terminal" variant="terminal" defaultValue="bun">
        <CodeBlockHeader>
          <CodeBlockTabs aria-label="Package manager">
            <CodeBlockTab value="bun">bun</CodeBlockTab>
            <CodeBlockTab value="npm">npm</CodeBlockTab>
            <CodeBlockTab value="pnpm">pnpm</CodeBlockTab>
          </CodeBlockTabs>
          <CodeBlockActions>
            <CodeBlockCopy />
          </CodeBlockActions>
        </CodeBlockHeader>
        {Object.entries(install).map(([manager, code]) => (
          <CodeBlockContent
            key={manager}
            value={manager}
            code={code}
            language="bash"
            aria-label={`Install with ${manager}`}
          />
        ))}
      </CodeBlock>
    );
  }
  return (
    <CodeBlock variant={variant} defaultValue="ts">
      <CodeBlockHeader>
        <CodeBlockFilename value="ts">publish.ts</CodeBlockFilename>
        <CodeBlockFilename value="py">publish.py</CodeBlockFilename>
        <CodeBlockTabs>
          <CodeBlockTab value="ts">TypeScript</CodeBlockTab>
          <CodeBlockTab value="py">Python</CodeBlockTab>
        </CodeBlockTabs>
        <CodeBlockActions>
          <CodeBlockWrapToggle />
          <CodeBlockCopy />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent value="ts" code={typescript} language="ts" highlightLines={[6, 7]} />
      <CodeBlockContent value="py" code={python} language="python" highlightLines={[7, 8]} />
    </CodeBlock>
  );
}
