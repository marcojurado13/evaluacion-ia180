"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function OrderList({
  labels,
  order,
  onChange,
}: {
  labels: Record<string, string>;
  order: string[];
  onChange: (order: string[]) => void;
}) {
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  function dropOn(index: number) {
    if (dragFrom === null || dragFrom === index) return;
    const next = [...order];
    const [item] = next.splice(dragFrom, 1);
    next.splice(index, 0, item);
    onChange(next);
    setDragFrom(null);
  }

  return (
    <ol className="space-y-2">
      {order.map((id, index) => (
        <li
          key={id}
          draggable
          onDragStart={() => setDragFrom(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={() => dropOn(index)}
          className="flex items-center gap-2 rounded-xl border border-[#1c1712]/15 bg-white px-3 py-2"
        >
          <span className="font-heading w-7 text-xl text-[#8c3418]">{index + 1}</span>
          <span className="flex-1 text-base font-medium">{labels[id] ?? id}</span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-xl"
              aria-label={`Subir ${labels[id] ?? id}`}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              <ChevronUp className="size-5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xl"
              aria-label={`Bajar ${labels[id] ?? id}`}
              disabled={index === order.length - 1}
              onClick={() => move(index, 1)}
            >
              <ChevronDown className="size-5" />
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}
