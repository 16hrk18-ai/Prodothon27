"use client";

import { GRANTABLE_KEYS, RESOURCES } from "@/domain/resources";
import type { Grant, ResourceKey } from "@/domain/types";

export interface EventOption {
  id: string;
  label: string;
}

/**
 * Flexible permission editor: any number of modules per coordinator, and for
 * event-linked modules either "all items" or only specific events.
 * (The server re-validates every grant; this is a convenience UI.)
 */
export function GrantEditor({
  value,
  onChange,
  events,
  idPrefix,
}: {
  value: Grant[];
  onChange: (g: Grant[]) => void;
  events: EventOption[];
  idPrefix: string;
}) {
  const get = (k: ResourceKey) => value.find((g) => g.module === k);
  const set = (k: ResourceKey, g: Grant | null) => onChange([...value.filter((x) => x.module !== k), ...(g ? [g] : [])]);

  return (
    <fieldset className="grid gap-3">
      <legend className="label mb-1">Responsibilities</legend>
      <ul className="grid gap-2">
        {GRANTABLE_KEYS.map((k) => {
          const def = RESOURCES[k];
          const g = get(k);
          const id = `${idPrefix}-${k}`;
          return (
            <li key={k} className="panel p-3 grid gap-2">
              <label className="check" htmlFor={id}>
                <input id={id} type="checkbox" checked={!!g} onChange={(e) => set(k, e.target.checked ? { module: k, scope: "all", eventIds: [] } : null)} />
                <span className="font-semibold">{def.label}</span>
              </label>
              {g && def.eventField ? (
                <div className="grid gap-2 pl-8">
                  <label className="label" htmlFor={`${id}-scope`}>Applies to</label>
                  <select
                    id={`${id}-scope`}
                    className="select"
                    value={g.scope}
                    onChange={(e) => set(k, { ...g, scope: e.target.value as Grant["scope"], eventIds: e.target.value === "all" ? [] : g.eventIds })}
                  >
                    <option value="all">{def.eventField === "self" ? "All events (can also create events)" : "All items"}</option>
                    <option value="events">Only selected events</option>
                  </select>
                  {g.scope === "events" ? (
                    events.length === 0 ? (
                      <p className="help">No events exist yet.</p>
                    ) : (
                      <div role="group" aria-label={`Events for ${def.label}`} className="grid gap-1">
                        {events.map((ev) => (
                          <label key={ev.id} className="check">
                            <input
                              type="checkbox"
                              checked={g.eventIds.includes(ev.id)}
                              onChange={(e) => set(k, { ...g, eventIds: e.target.checked ? [...g.eventIds, ev.id] : g.eventIds.filter((x) => x !== ev.id) })}
                            />
                            <span>{ev.label}</span>
                          </label>
                        ))}
                        {g.eventIds.length === 0 ? <p className="error-text">Select at least one event, otherwise this grant is ignored.</p> : null}
                      </div>
                    )
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

export function grantSummary(grants: Grant[], events: EventOption[]): string {
  if (grants.length === 0) return "No access yet";
  return grants
    .map((g) => {
      const label = RESOURCES[g.module]?.label ?? g.module;
      if (g.scope === "all") return label;
      const names = g.eventIds.map((id) => events.find((e) => e.id === id)?.label ?? id);
      return `${label} (${names.join(", ")})`;
    })
    .join(" · ");
}
