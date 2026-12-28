"use client";

import { useState } from "react";
import { Check, Copy as CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";

const Copy = ({ title, mask }: { title: string; mask: string }) => {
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
    <div className="flex items-center justify-between gap-2 px-1">
      <div className="min-w-0 text-xs font-medium text-gray-600">
        <span>Transfer share code</span>
        <code className="mt-1 block select-all break-all text-gray-900">{title}</code>
      </div>
      <Button
        type="button"
        className="h-11 w-24 shrink-0 gap-1.5 border-gray-300 bg-white text-gray-800 hover:bg-gray-50 [&_svg]:size-4"
        variant="outline"
        size="sm"
        onClick={copyToClipboard}
        aria-label={hasCopied ? "Share code copied" : `Copy share code for account ending in ${mask}`}
      >
        {hasCopied ? <Check aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        {hasCopied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
};

export default Copy;
