import { decodeUSISave } from "./decoder";
import { requireTitanStage } from "./stage";
import { extractProgression } from "./extractors/progression";
import { extractResources } from "./extractors/resources";
import { extractTitanComponents } from "./extractors/titanComponents";
import { extractWarps } from "./extractors/warps";
import { extractCrewUpgrades } from "./extractors/crewUpgrades";
import { extractSplicedCrew } from "./extractors/splicedCrew";
import { extractCrewPointUpgrades } from "./extractors/crewPointUpgrades";
import { loadImportDefinitions, loadPublicImportDefinitions } from "./importDefinitions";
import { mapResources, mapImportedResources, loadPublicResourceDefinitions } from "./resourceMapping";
import { buildImportChanges } from "./buildImportChanges";
import { extractReintegrations } from "./saveHistoryMetadata";

/** One validated extraction path for previews and direct archive restores. */
export async function prepareGameImport(exportString:string, compareAccount:boolean) {
  const save = await decodeUSISave(exportString);
  requireTitanStage(save);
  const splicedCrew = extractSplicedCrew(save);
  const authenticatedDefinitions = compareAccount ? await loadImportDefinitions() : null;
  const definitions = authenticatedDefinitions ?? await loadPublicImportDefinitions();
  const progression = extractProgression(save);
  const resources = extractResources(save);
  const mapping = compareAccount
    ? await mapResources(resources)
    : mapImportedResources(resources, await loadPublicResourceDefinitions());
  const titanComponents = extractTitanComponents(save, definitions.core);
  const warps = extractWarps(save, definitions.warps, definitions.nodes);
  const crewUpgrades = extractCrewUpgrades(save, definitions.crew);
  const crewPoints = extractCrewPointUpgrades(save, definitions.crewPoints);
  if (!mapping.mapped.length || titanComponents.length < 5 || titanComponents.length > 7 || !crewUpgrades.length) {
    throw new Error("The game save is missing required calculator state.");
  }
  const changes = authenticatedDefinitions
    ? buildImportChanges(mapping.mapped, titanComponents, crewUpgrades, warps, authenticatedDefinitions)
    : [];
  return {save, mapping, progression, titanComponents, warps, crewUpgrades, splicedCrew, crewPoints,
    changes, playerLastUpdated:authenticatedDefinitions?.current.playerUpdatedAt ?? null,
    reintegrations:extractReintegrations(save)};
}
