import React, { useState } from "react";
import "./App.css";

// Catalog: Function blocks + selectable component options for each
const BLOCK_CATALOG = [
  {
    type: "Vereinzeln",
    icon: "🧲",
    choices: [
      { name: "Flexibowl", label: "Flexibowl", price: 3500 },
      { name: "Bin-Picking", label: "Bin-Picking", price: 5000 },
      { name: "Vibratory Feeder", label: "Vibratory Feeder", price: 2200 },
    ],
  },
  {
    type: "Handling",
    icon: "🤖",
    choices: [
      { name: "SCARA Robot", label: "SCARA Robot", price: 12500 },
      { name: "XYZ Portal", label: "XYZ Portal", price: 9500 },
      { name: "6-Axis Robot", label: "6-Axis Robot", price: 19500 },
    ],
  },
  {
    type: "Prüfen",
    icon: "🔍",
    choices: [
      { name: "2D Kamera", label: "2D Kamera", price: 3400 },
      { name: "3D Kamera", label: "3D Kamera", price: 5400 },
      { name: "Laser Micrometer", label: "Laser Micrometer", price: 4100 },
    ],
  },
  {
    type: "Sortieren",
    icon: "🔀",
    choices: [
      { name: "Pusher", label: "Pusher", price: 1200 },
      { name: "Diverter", label: "Diverter", price: 1800 },
    ],
  },
  {
    type: "Montieren",
    icon: "🔩",
    choices: [
      { name: "Schrauber", label: "Screwdriver", price: 2900 },
      { name: "Press", label: "Press", price: 4000 },
    ],
  },
  {
    type: "Speichern",
    icon: "📦",
    choices: [
      { name: "Buffer", label: "Buffer", price: 1700 },
      { name: "Tray", label: "Tray", price: 650 },
    ],
  },
  {
    type: "Bereitstellen",
    icon: "🚚",
    choices: [
      { name: "Conveyor", label: "Conveyor", price: 1800 },
      { name: "Palletizing", label: "Palletizing", price: 2100 },
    ],
  },
  {
    type: "Prozess",
    icon: "⚙️",
    choices: [
      { name: "Stanzen", label: "Stanzen", price: 4700 },
      { name: "Lasern", label: "Lasern", price: 6600 },
      { name: "Schweißen", label: "Schweißen", price: 8500 },
    ],
  },
];

// UI: Block Card (in catalog)
function BlockCard({ blockType, onAdd }) {
  return (
    <div className="block-card" onClick={() => onAdd(blockType)}>
      <div className="block-icon">{blockType.icon}</div>
      <div className="block-title">{blockType.type}</div>
    </div>
  );
}

// UI: Workflow Block (user has selected, needs to be specified)
function WorkflowBlock({ block, index, onSpecify, onRemove }) {
  return (
    <div className="workflow-block">
      <span className="workflow-block-label">
        {block.icon} {block.type}
      </span>
      <span>
        {block.choice ? (
          <>
            <b>{block.choice.label}</b> (€{block.choice.price.toLocaleString()})
          </>
        ) : (
          <button className="specify-btn" onClick={() => onSpecify(index)}>
            Specify
          </button>
        )}
      </span>
      <button className="remove-btn" onClick={() => onRemove(index)}>
        Remove
      </button>
    </div>
  );
}

export default function App() {
  const [workflow, setWorkflow] = useState([]);
  const [showSpecModal, setShowSpecModal] = useState(false);
  const [specIndex, setSpecIndex] = useState(null);
  const [total, setTotal] = useState(null);

  // Add block to workflow
  function addBlock(blockType) {
    setWorkflow((w) => [
      ...w,
      { ...blockType, choice: null } // Add with no component chosen yet
    ]);
    setTotal(null); // Reset total
  }

  function removeBlock(idx) {
    setWorkflow((w) => w.filter((_, i) => i !== idx));
    setTotal(null);
  }

  function openSpecModal(idx) {
    setSpecIndex(idx);
    setShowSpecModal(true);
  }

  function handleSpecChoice(choice) {
    setWorkflow((w) =>
      w.map((block, i) =>
        i === specIndex ? { ...block, choice } : block
      )
    );
    setShowSpecModal(false);
    setSpecIndex(null);
  }

  function calculateTotal() {
    setTotal(
      workflow.reduce((sum, block) => sum + (block.choice ? block.choice.price : 0), 0)
    );
  }

  function reset() {
    setWorkflow([]);
    setTotal(null);
  }

  // Drag-and-drop logic (MVP: drag from catalog, drop in workflow)
  function handleDragStart(e, blockType) {
    e.dataTransfer.setData("blockType", JSON.stringify(blockType));
  }
  function handleDrop(e) {
    const data = e.dataTransfer.getData("blockType");
    if (data) {
      addBlock(JSON.parse(data));
    }
  }
  function allowDrop(e) { e.preventDefault(); }

  return (
    <div className="main-wrapper">
      <h1 className="main-heading">🦾 Automation Process Builder</h1>
      <div className="content-row">
        {/* Catalog */}
        <div className="catalog-panel">
          <h2>Catalog</h2>
          <div className="catalog-list">
            {BLOCK_CATALOG.map((blockType) => (
              <div
                draggable
                key={blockType.type}
                onDragStart={(e) => handleDragStart(e, blockType)}
              >
                <BlockCard blockType={blockType} onAdd={addBlock} />
              </div>
            ))}
          </div>
        </div>
        {/* Workflow */}
        <div
          className="workflow-panel"
          onDrop={handleDrop}
          onDragOver={allowDrop}
        >
          <h2>Workflow</h2>
          {workflow.length === 0 && (
            <div className="empty-workflow">Drag blocks here to start your process.</div>
          )}
          <div className="workflow-list">
            {workflow.map((block, i) => (
              <WorkflowBlock
                key={i}
                block={block}
                index={i}
                onSpecify={openSpecModal}
                onRemove={removeBlock}
              />
            ))}
          </div>
          <div className="workflow-actions">
            <button className="primary-btn" onClick={calculateTotal} disabled={!workflow.length}>
              Calculate Price
            </button>
            <button className="secondary-btn" onClick={reset}>
              Reset
            </button>
          </div>
          {total !== null && (
            <div className="workflow-total">
              <b>Total Cost:</b> <span className="highlight">€{total.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Block specification */}
      {showSpecModal && specIndex !== null && (
        <div className="modal-backdrop" onClick={() => setShowSpecModal(false)}>
          <div className="spec-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Specify: {workflow[specIndex].type}</h3>
            <div className="choice-list">
              {workflow[specIndex].choices.map((choice) => (
                <button
                  key={choice.name}
                  className="choice-btn"
                  onClick={() => handleSpecChoice(choice)}
                >
                  {choice.label} (€{choice.price.toLocaleString()})
                </button>
              ))}
            </div>
            <button className="modal-close" onClick={() => setShowSpecModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
