"use client";

import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useMemo, useState, useTransition } from "react";

type Item = { id: string; name: string; category: string };

// Generate 10,000 items outside the component so it's only created once
const HEAVY_ITEMS: Item[] = Array.from({ length: 10000 }, (_, i) => ({
 id: `item-${i + 1}`,
 name: `Product #${i + 1} - ${i % 2 === 0 ? "Wireless Keyboard" : "4K Monitor"}`,
 category: i % 3 === 0 ? "Electronics" : "Accessories",
}));

export default function Counter() {
 // 1. URGENT STATE: Bound directly to the <input> so typing never lags
 const [query, setQuery] = useState("");

 // 2. NON-URGENT STATE: Deferred via Fiber so filtering 10,000 items happens in the background
 const [deferredQuery, setDeferredQuery] = useState("");
 const [isPending, startTransition] = useTransition();

 const handleSearch = (value: string) => {
  // High-priority Fiber update: appears in the input box immediately
  setQuery(value);

  // Low-priority Fiber transition: React can pause/abandon this if you keep typing
  startTransition(() => {
   setDeferredQuery(value);
  });
 };

 // Heavy filtering only runs when the background transition updates deferredQuery
 const filteredItems = useMemo(() => {
  const term = deferredQuery.trim().toLowerCase();
  if (!term) return HEAVY_ITEMS;

  return HEAVY_ITEMS.filter(
   (item) =>
    item.name.toLowerCase().includes(term) ||
    item.category.toLowerCase().includes(term)
  );
 }, [deferredQuery]);

 return (
  <div className="w-full max-w-lg mx-auto p-4 space-y-4">
   <Field>
    <FieldLabel>Search Items</FieldLabel>
    <FieldContent>
     <Input
      value={query}
      onChange={(e) => handleSearch(e?.target?.value)}
     />
    </FieldContent>
    <FieldDescription>
     {isPending && <span className="flex items-center gap-2 text-primary"><Spinner /> Finding matches...</span>}
    </FieldDescription>
   </Field>

   {/* RECONCILIATION BY TYPE:
          If 0 matches, React tears down <ul> and mounts <p>.
          When matches return, React tears down <p> and mounts <ul>. */}
   {filteredItems.length === 0 ? (
    <p className="text-sm text-center py-8 text-muted-foreground">
     No products matched "{deferredQuery}"
    </p>
   ) : (
    <ul className="max-h-96 overflow-y-auto border rounded-md divide-y">
     {filteredItems.map((item) => (
      /* RECONCILIATION BY STABLE KEY:
         Using item.id lets React preserve and reuse matching <li> DOM nodes
         instead of rewriting thousands of rows from scratch. */
      <li key={item.id} className="px-3 py-2 text-sm flex justify-between">
       <span>{item.name}</span>
       <span className="text-xs text-muted-foreground">{item.category}</span>
      </li>
     ))}
    </ul>
   )}
  </div>
 );
}