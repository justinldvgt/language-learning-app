import { useState } from "react";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { templateModule } from "./index.ts";

/**
 * Example module screen. Copy this folder to start a new module,
 * then replace this component with your own learning mode.
 */
export default function TemplatePage() {
  // Local state example: a simple counter.
  const [count, setCount] = useState(0);

  return (
    <div>
      <PageHeader
        icon={templateModule.icon}
        title={templateModule.title}
        description={templateModule.description}
      />

      <Card className="space-y-4">
        <p>
          This is the template module. It shows how a module uses the shared UI components from{" "}
          <code className="rounded bg-stone-100 px-1 dark:bg-stone-800">src/core/ui</code>.
        </p>
        <p className="text-stone-600 dark:text-stone-400">
          You clicked the button <strong>{count}</strong> {count === 1 ? "time" : "times"}.
        </p>
        <div className="flex gap-3">
          <Button onClick={() => setCount(count + 1)}>Click me</Button>
          <Button variant="secondary" onClick={() => setCount(0)}>
            Reset
          </Button>
        </div>
      </Card>
    </div>
  );
}
