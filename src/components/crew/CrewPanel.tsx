import { useState } from "react";

import { Button } from "@/components/ui/button";

import SplicedCrewPanel from "./SplicedCrewPanel";
import CrewPointPanel from "./CrewPointPanel";

type CrewSection =
  | "Spliced Crew"
  | "Humanity"
  | "Corruption";

const sections: CrewSection[] = [
  "Spliced Crew",
  "Humanity",
  "Corruption"
];

/**
 * Shared Crew calculator navigation.
 *
 * Both guest and authenticated users use this panel.
 * Individual sections consume the same PlayerWorkspace.
 */
export default function CrewPanel() {

  const [section, setSection] =
    useState<CrewSection>("Spliced Crew");

  return (
    <div className="space-y-4">

      <nav
        aria-label="Crew calculator sections"
        className="flex flex-wrap gap-2"
      >
        {sections.map(item => (
          <Button
            key={item}
            variant={
              section === item
                ? "default"
                : "outline"
            }
            aria-pressed={section === item}
            onClick={() => setSection(item)}
          >
            {item}
          </Button>
        ))}
      </nav>

      {section === "Spliced Crew" ? (
        <SplicedCrewPanel />
      ) : (
        <CrewPointPanel
          key={section}
          track={section}
        />
      )}

    </div>
  );
}