"use client";

import {
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Redo,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Undo,
  Upload,
} from "lucide-react";

import { track } from "@vercel/analytics";

import dynamic from "next/dynamic";

import { useMemo } from "react";

import { BUILD_FILE_EXTENSIONS, BUILD_FILE_TYPES, validateFile } from "~/utils/validation";

import treeVersion from "../../../public/data/passive-tree-version.json";
import { Filters } from "./components/Sidebar/Filters";
import { NodeDetails } from "./components/Sidebar/NodeDetails";
import { StatsPanel } from "./components/Sidebar/StatsPanel";
import { useSkillTree } from "./hooks/useSkillTree";
import { searchNodes } from "./utils/treeUtils";

// The canvas is browser-only and heavy; load it after the page text renders.
const TreeViewer = dynamic(
  () => import("./components/TreeViewer/TreeViewer").then((m) => m.TreeViewer),
  { ssr: false, loading: () => <div className="w-full h-full animate-pulse bg-muted/20" /> }
);

export function SkillTreeClient() {
  const {
    // Core state
    treeData,
    error,
    selectedNode,
    setSelectedNode,
    selectedAscendancy,
    handleAscendancyChange,
    allocatedNodes,
    handleNodeAllocate,
    searchTerm,
    setSearchTerm,
    isRegexSearch,
    setIsRegexSearch,
    importStatus,

    // Filter state
    highlightKeystones,
    setHighlightKeystones,
    highlightNotables,
    setHighlightNotables,
    highlightNormal,
    setHighlightNormal,
    hideUnidentified,
    setHideUnidentified,
    hideUnselected,
    setHideUnselected,
    hideNormal,
    setHideNormal,
    showKeywordDetails,
    setShowKeywordDetails,
    showSkillDetails,
    setShowSkillDetails,

    // Sidebar state
    leftSidebarVisible,
    rightSidebarVisible,
    toggleLeftSidebar,
    toggleRightSidebar,

    // History functions
    undo,
    redo,
    canUndo,
    canRedo,

    // Actions
    resetTree,
    handleExport,
    handleImport,
    getShareLink,
  } = useSkillTree();

  // Compute the actual matching nodes once and pass that to the sidebar,
  // instead of handing it every node in the tree.
  const searchResults = useMemo(() => {
    if (!treeData || !searchTerm) return [];
    const matchedIds = searchNodes(treeData.nodes, searchTerm, isRegexSearch);
    return Object.values(treeData.nodes).filter((node) => matchedIds.has(node.id));
  }, [treeData, searchTerm, isRegexSearch]);

  // Derive the ascendancy filter list from the loaded tree data where possible,
  // falling back to nothing extra when data is unavailable.
  const ascendancies = useMemo(() => {
    if (!treeData) return undefined;
    const names = new Set<string>();
    for (const node of Object.values(treeData.nodes)) {
      if (node.ascendancy) {
        names.add(node.ascendancy.charAt(0).toUpperCase() + node.ascendancy.slice(1));
      }
    }
    return ["None", ...Array.from(names).sort()];
  }, [treeData]);

  if (error) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-background text-foreground">
        <div className="flex flex-col items-center gap-4 p-6 rounded-lg border border-destructive/50 bg-destructive/10">
          <div className="text-lg font-medium text-destructive">Error loading skill tree</div>
          <div className="text-sm text-muted-foreground">{error.message}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col w-full h-[calc(100vh-4rem)] bg-background text-foreground overflow-hidden">
      {/* Rest of the component remains unchanged */}
      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar - Filters */}
        <div
          className={`border-r border-border overflow-y-auto transition-all duration-300 ease-in-out
          ${leftSidebarVisible ? "w-80" : "w-12"}`}
        >
          <div className="sticky top-0 p-2 bg-background border-b border-border z-10">
            <button
              onClick={toggleLeftSidebar}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
              title={leftSidebarVisible ? "Collapse Filters" : "Expand Filters"}
            >
              {leftSidebarVisible ? (
                <>
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" />
                    Filters
                  </span>
                  <ChevronLeft className="w-4 h-4" />
                </>
              ) : (
                <SlidersHorizontal className="w-4 h-4 mx-auto" />
              )}
            </button>
          </div>
          {leftSidebarVisible && (
            <div className="p-4">
              <Filters
                selectedAscendancy={selectedAscendancy}
                onAscendancyChange={handleAscendancyChange}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                isRegexSearch={isRegexSearch}
                onRegexSearchChange={setIsRegexSearch}
                highlightKeystones={highlightKeystones}
                onHighlightKeystonesChange={setHighlightKeystones}
                highlightNotables={highlightNotables}
                onHighlightNotablesChange={setHighlightNotables}
                highlightNormal={highlightNormal}
                onHighlightNormalChange={setHighlightNormal}
                hideUnidentified={hideUnidentified}
                onHideUnidentifiedChange={setHideUnidentified}
                hideUnselected={hideUnselected}
                onHideUnselectedChange={setHideUnselected}
                hideNormal={hideNormal}
                onHideNormalChange={setHideNormal}
                showKeywordDetails={showKeywordDetails}
                onShowKeywordDetailsChange={setShowKeywordDetails}
                showSkillDetails={showSkillDetails}
                onShowSkillDetailsChange={setShowSkillDetails}
                searchResults={searchResults}
                ascendancies={ascendancies}
                allocatedNodes={allocatedNodes}
                onNodeClick={(node) => {
                  setSelectedNode(node);
                  handleNodeAllocate(node);
                }}
                onNodeHover={setSelectedNode}
              />
            </div>
          )}
        </div>

        {/* Tree Viewer Container */}
        <div className="flex-1 min-w-0 relative">
          {/* Data version badge */}
          <div className="absolute top-4 left-4 z-50">
            <span
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/80 px-2.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm"
              title={`Official passive tree export ${treeVersion.gameVersion} (patch 0.5 Return of the Ancients, 0.5.5 Forbidden Rites)`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gem-ruby" />
              Data: {treeVersion.gameVersion} tree · compatible through{" "}
              {treeVersion.compatibleThrough}
            </span>
          </div>

          {importStatus && (
            <div
              role="status"
              className={`absolute top-4 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-3 py-1.5 text-sm font-medium backdrop-blur-sm ${
                importStatus.type === "success"
                  ? "border-emerald-500/50 bg-emerald-950/85 text-emerald-100"
                  : "border-destructive/50 bg-destructive/90 text-destructive-foreground"
              }`}
            >
              {importStatus.message}
            </div>
          )}

          {/* Tree Viewer */}
          <TreeViewer
            treeData={treeData}
            selectedAscendancy={selectedAscendancy}
            selectedNode={selectedNode}
            onNodeSelect={setSelectedNode}
            allocatedNodes={allocatedNodes}
            onNodeAllocate={handleNodeAllocate}
            searchTerm={searchTerm}
            isRegexSearch={isRegexSearch}
          />

          {/* Bottom Bar - Actions */}
          <div className="absolute bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="px-4 py-2">
              <div className="flex items-center justify-between gap-4">
                {/* Tree Info */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/50">
                    <span className="text-muted-foreground">Allocated:</span>
                    <span className="font-medium">{allocatedNodes.size}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/50">
                    <span className="text-muted-foreground">Ascendancy:</span>
                    <span className="font-medium">{selectedAscendancy}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {/* History Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={undo}
                      disabled={!canUndo}
                      className={`p-2 rounded-lg transition-colors ${
                        canUndo
                          ? "hover:bg-accent text-foreground"
                          : "text-muted-foreground cursor-not-allowed"
                      }`}
                      title="Undo"
                    >
                      <Undo className="w-4 h-4" />
                    </button>
                    <button
                      onClick={redo}
                      disabled={!canRedo}
                      className={`p-2 rounded-lg transition-colors ${
                        canRedo
                          ? "hover:bg-accent text-foreground"
                          : "text-muted-foreground cursor-not-allowed"
                      }`}
                      title="Redo"
                    >
                      <Redo className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="w-px h-6 bg-border mx-2" />

                  {/* Tree Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={resetTree}
                      className="p-2 rounded-lg hover:bg-accent transition-colors text-destructive hover:text-destructive"
                      title="Reset Tree"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        handleExport();
                        track("export", { tool: "skill-tree" });
                      }}
                      className="p-2 rounded-lg hover:bg-accent transition-colors"
                      title="Export Tree"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <label
                      className="p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer"
                      title="Import Tree"
                    >
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept=".build,.json,.txt,application/json,text/plain"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const validation = validateFile(
                              file,
                              BUILD_FILE_TYPES,
                              BUILD_FILE_EXTENSIONS
                            );
                            if (!validation.valid) {
                              alert(validation.error);
                              return;
                            }
                            handleImport(file);
                          }
                        }}
                      />
                    </label>
                    <button
                      onClick={() => {
                        const link = getShareLink();
                        navigator.clipboard.writeText(link);
                        track("share", { tool: "skill-tree" });
                      }}
                      className="p-2 rounded-lg hover:bg-accent transition-colors"
                      title="Share Tree"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Node Details & Stats */}
        <div
          className={`border-l border-border overflow-y-auto transition-all duration-300 ease-in-out
          ${rightSidebarVisible ? "w-96" : "w-12"}`}
        >
          <div className="sticky top-0 p-2 bg-background border-b border-border z-10">
            <button
              onClick={toggleRightSidebar}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
              title={rightSidebarVisible ? "Collapse Details" : "Expand Details"}
            >
              {rightSidebarVisible ? (
                <>
                  <span className="flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Details
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <Info className="w-4 h-4 mx-auto" />
              )}
            </button>
          </div>
          {rightSidebarVisible && (
            <div className="p-4 space-y-6">
              {/* Node Details */}
              <NodeDetails
                node={selectedNode}
                onClose={() => setSelectedNode(null)}
                showKeywordDetails={showKeywordDetails}
                showSkillDetails={showSkillDetails}
              />

              {/* Stats Summary */}
              {treeData && (
                <div className="border-t border-border pt-6">
                  <h2 className="text-xl font-bold mb-4">Stats Summary</h2>
                  <StatsPanel treeData={treeData} allocatedNodes={allocatedNodes} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
