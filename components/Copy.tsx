"use client";

import { useState } from "react";
import { Check, Copy as CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";

const Copy = ({ title }: { title: string }) => {
  const [hasCopied, setHasCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(title);
      setHasCopied(true);
      toast.success("Share code copied");
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      toast.error("Couldn’t copy the share code. Select and copy it instead.");
    }
  };

  return (
    <div className="share-code-row">
      <div className="share-code-value">
        <span>Transfer share code</span>
        <code title={title}>{title}</code>
      </div>
      <Button
        type="button"
        className="share-code-button"
        variant="outline"
        size="sm"
        onClick={copyToClipboard}
        aria-label={hasCopied ? "Share code copied" : "Copy transfer share code"}
      >
        {hasCopied ? <Check aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        {hasCopied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
};

export default Copy;
