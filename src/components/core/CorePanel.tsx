
import ResourcePanel from '../core/ResourcePanel'
import TitanComponentsPanel from '../core/TitanComponentsPanel'
import CrewUpgradesPanel from './CrewUpgradesPanel'
import { usePlayerResources } from '../../hooks/usePlayerResources'
import { type WriteGuard } from '../../utils/writeGuard'
import { type ApplyPurchases } from '../../utils/purchaseApi'
import { useState } from 'react'
import { loadCloudPlayerSnapshot } from '@/lib/workspace/loadCloudPlayerSnapshot'
import { usePlayerWorkspace } from '@/hooks/usePlayerWorkspace'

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
  const {
    workspace,
    loadSnapshot,
    applySimulation
  } = usePlayerWorkspace()

  const [cloudDiagnostic, setCloudDiagnostic] = useState('')
  const [checkingCloud, setCheckingCloud] = useState(false)

  async function loadCloudWorkspace() {
    if (checkingCloud) return
  
    setCheckingCloud(true)
    setCloudDiagnostic('Reading cloud snapshot...')
  
    try {
      const snapshot = await loadCloudPlayerSnapshot()
  
      // Confirm replacement only after the new snapshot
      // has been successfully retrieved and validated.
      if (workspace) {
        const confirmed = window.confirm(
          'A calculator workspace is already loaded.\n\n' +
          'Loading your cloud save will replace its baseline ' +
          'and discard its current simulated changes.\n\n' +
          'Continue?'
        )
  
        if (!confirmed) {
          setCloudDiagnostic('Cloud load cancelled.')
          return
        }
      }
  
      loadSnapshot(snapshot, {
        gameVersion: 'cloud',
        compatibilityVersion: 0,
        gameSaveTimestamp: null,
        importedAt: new Date().toISOString()
      })
  
      setCloudDiagnostic(
        'Cloud snapshot loaded into PlayerWorkspace.'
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
  function testWorkspaceSimulation() {
    applySimulation(current => {
      const first = current.titanComponents[0]
  
      if (!first || first.level >= 2147483647) {
        return current
      }
  
      return {
        ...current,
        titanComponents: current.titanComponents.map(
          (component, index) =>
            index === 0
              ? { ...component, level: component.level + 1 }
              : component
        )
      }
    })
  }
  return (
    <>
  
      {import.meta.env.DEV && (
        <div className="mb-4 rounded-lg border border-slate-700 p-4">
          <button
            type="button"
            disabled={checkingCloud}
            onClick={() => void loadCloudWorkspace()}
            className="rounded bg-slate-700 px-4 py-2 text-white
              disabled:opacity-50"
          >
          {checkingCloud
            ? 'Loading Cloud...'
            : 'Load Cloud Workspace'}
          </button>

          {cloudDiagnostic && (
            <p className="mt-3 wrap-break-word text-sm text-slate-300">
              {cloudDiagnostic}
            </p>
          )}
          {workspace && (
            <p className="mt-2 text-sm text-cyan-300">
              Workspace active:
              {' '}
              {workspace.simulatedState.resources.length} resources,
              {' '}
              {workspace.simulatedState.titanComponents.length} Titan components
              {' | '}
              Unsaved changes:
              {' '}
              {workspace.hasUnsavedChanges ? 'Yes' : 'No'}
            </p>
          )}
        </div>
      )}
      {import.meta.env.DEV && workspace && (
        <button
          type="button"
          onClick={testWorkspaceSimulation}
          className="ml-2 rounded bg-amber-700 px-4 py-2 text-white"
        >
          Test Simulation Change
        </button>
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
