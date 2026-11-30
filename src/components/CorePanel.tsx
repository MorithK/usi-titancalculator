
import ResourcePanel from './ResourcePanel'
import TitanComponentsPanel from './TitanComponentsPanel'
import CrewUpgradesPanel from './CrewUpgradesPanel'
import { usePlayerResources } from '../hooks/usePlayerResources'
import { type WriteGuard } from '../utils/writeGuard'
import { type ApplyPurchases } from '../utils/purchaseApi'
import { useState } from 'react'
import { loadCloudPlayerSnapshot } from '@/lib/workspace/loadCloudPlayerSnapshot'

export default function CorePanel({
  userId,
  highestSector,
  resourceRevision,
  writeGuard,
  onApplyPurchases
}: {
  userId: string
  highestSector: number
  resourceRevision: number
  writeGuard: WriteGuard
  onApplyPurchases: ApplyPurchases
}) {
  const resourceState = usePlayerResources(
    userId,
    resourceRevision
  )
  
const [cloudDiagnostic, setCloudDiagnostic] =
  useState('')

const [checkingCloud, setCheckingCloud] =
  useState(false)

async function checkCloudSnapshot() {
  if (checkingCloud) return

  setCheckingCloud(true)
  setCloudDiagnostic('Loading cloud snapshot...')

  try {
    const snapshot = await loadCloudPlayerSnapshot()

    const summary = {
      resources: snapshot.resources.length,
      titanComponents: snapshot.titanComponents.length,
      crewUpgrades: snapshot.crewUpgrades.length,
      warps: snapshot.warps.warps.length,
      warpNodes: snapshot.warps.nodes.length,
      farmingRegion: snapshot.farmingRegionId,
      recordedRegion: snapshot.progression.currentRegionId,
      warpTether: snapshot.warps.tetheredWarpName
    }

    console.table(summary)

    setCloudDiagnostic(
      `Cloud snapshot loaded: ${JSON.stringify(summary)}`
    )
  } catch (error) {
    setCloudDiagnostic(
      error instanceof Error
        ? `Cloud load failed: ${error.message}`
        : 'Cloud load failed.'
    )
  } finally {
    setCheckingCloud(false)
  }
}


  return (
    <>
  
      {import.meta.env.DEV && (
        <div className="mb-4 rounded-lg border border-slate-700 p-4">
          <button
            type="button"
            disabled={checkingCloud}
            onClick={() => void checkCloudSnapshot()}
            className="rounded bg-slate-700 px-4 py-2 text-white
              disabled:opacity-50"
          >
            {checkingCloud
              ? 'Checking Cloud...'
              : 'Test Cloud Snapshot'}
          </button>

          {cloudDiagnostic && (
            <p className="mt-3 wrap-break-word text-sm text-slate-300">
              {cloudDiagnostic}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ResourcePanel
          userId={userId}
          resourceState={resourceState}
          resourceType="Fragment"
          writeGuard={writeGuard}
        />

        <ResourcePanel
          userId={userId}
          resourceState={resourceState}
          resourceType="Specimen"
          writeGuard={writeGuard}
        />
      </div>

      <TitanComponentsPanel
        userId={userId}
        highestSector={highestSector}
        resourceState={resourceState}
        resourceRevision={resourceRevision}
        writeGuard={writeGuard}
        onApplyPurchases={onApplyPurchases}
      />

      <CrewUpgradesPanel
        userId={userId}
        highestSector={highestSector}
        resourceState={resourceState}
        resourceRevision={resourceRevision}
        writeGuard={writeGuard}
        onApplyPurchases={onApplyPurchases}
      />
    </>
  )
}
