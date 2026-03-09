import React, { useState, useCallback, useEffect, useMemo } from "react";
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  applyEdgeChanges,
  applyNodeChanges,
  Handle,
  Position,
  MarkerType,
  BaseEdge,
  getSmoothStepPath,
  EdgeLabelRenderer,
} from "reactflow";
import "reactflow/dist/style.css";

// --- 1. 自定义科技感全信息节点 ---
const CardNode = ({ data }) => {
  const [zhDesc, setZhDesc] = useState("SYSTEM: 正在解密效果文本...");

  useEffect(() => {
    const translateEffect = async () => {
      if (!data.enDesc) return;
      try {
        const res = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(
            data.enDesc
          )}`
        );
        const json = await res.json();
        setZhDesc(json[0].map((item) => item[0]).join(""));
      } catch (e) {
        setZhDesc("ERROR: 翻译同步失败");
      }
    };
    translateEffect();
  }, [data.enDesc]);

  return (
    <div
      style={{
        background: "rgba(10, 20, 40, 0.95)",
        border: "2px solid #00d2ff",
        borderRadius: "12px",
        width: "200px",
        color: "#e2e8f0",
        position: "relative",
        boxShadow: "0 0 20px rgba(0, 210, 255, 0.4)",
        backdropFilter: "blur(10px)",
        fontFamily: "monospace",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#00d2ff", width: "10px", height: "10px" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#ff0055", width: "10px", height: "10px" }}
      />

      <button
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent("delete-node", { detail: data.nodeId })
          )
        }
        style={{
          position: "absolute",
          top: "-12px",
          right: "-12px",
          background: "#ff0055",
          color: "white",
          border: "2px solid #0f172a",
          borderRadius: "50%",
          width: "28px",
          height: "28px",
          cursor: "pointer",
          zIndex: 10,
        }}
      >
        ✕
      </button>

      <img
        src={data.image}
        style={{
          width: "100%",
          minHeight: "285px",
          display: "block",
          borderRadius: "10px 10px 0 0",
        }}
        alt="Card"
      />

      <div
        style={{
          padding: "10px",
          background:
            "linear-gradient(180deg, rgba(0,210,255,0.1) 0%, rgba(0,0,0,0) 100%)",
        }}
      >
        <div
          style={{
            fontSize: "14px",
            fontWeight: "bold",
            color: "#00d2ff",
            marginBottom: "4px",
          }}
        >
          {data.name}
        </div>

        {/* 分类信息栏 */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "4px",
            marginBottom: "8px",
          }}
        >
          {data.attribute && (
            <span
              style={{
                background: "#7e22ce",
                padding: "1px 5px",
                borderRadius: "3px",
                fontSize: "9px",
              }}
            >
              {data.attribute}
            </span>
          )}
          <span
            style={{
              background: "#1e40af",
              padding: "1px 5px",
              borderRadius: "3px",
              fontSize: "9px",
            }}
          >
            {data.type}
          </span>
          {data.race && (
            <span
              style={{
                background: "#374151",
                padding: "1px 5px",
                borderRadius: "3px",
                fontSize: "9px",
              }}
            >
              {data.race}
            </span>
          )}
        </div>

        {/* 系列信息 */}
        {data.archetype && (
          <div
            style={{
              fontSize: "10px",
              color: "#fbbf24",
              marginBottom: "6px",
              borderLeft: "2px solid #fbbf24",
              paddingLeft: "5px",
            }}
          >
            ARCHTYPE: {data.archetype}
          </div>
        )}

        {/* 翻译效果 */}
        <div
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            maxHeight: "100px",
            overflowY: "auto",
            textAlign: "left",
            lineHeight: "1.4",
            background: "rgba(0,0,0,0.4)",
            padding: "8px",
            borderRadius: "6px",
          }}
        >
          {zhDesc}
        </div>
      </div>
    </div>
  );
};

// --- 2. 自定义连线 ---
const CustomEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          strokeWidth: 3,
          stroke: "#00d2ff",
          filter: "drop-shadow(0 0 5px #00d2ff)",
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: "all",
          }}
        >
          <button
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("remove-edge", { detail: id })
              )
            }
            style={{
              background: "#020617",
              color: "#ff0055",
              border: "1px solid #ff0055",
              borderRadius: "50%",
              width: "20px",
              height: "20px",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

const nodeTypes = { cardNode: CardNode };
const edgeTypes = { custom: CustomEdge };

export default function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  useEffect(() => {
    const onRemoveEdge = (e) =>
      setEdges((eds) => eds.filter((edge) => edge.id !== e.detail));
    const onDeleteNode = (e) => {
      setNodes((nds) => {
        const target = nds.find((n) => n.id === e.detail);
        if (target) {
          setHistory((prev) => {
            if (prev.some((h) => h.nodeId === target.data.nodeId)) return prev;
            return [target.data, ...prev].slice(0, 30);
          });
        }
        return nds.filter((n) => n.id !== e.detail);
      });
    };
    window.addEventListener("remove-edge", onRemoveEdge);
    window.addEventListener("delete-node", onDeleteNode);
    return () => {
      window.removeEventListener("remove-edge", onRemoveEdge);
      window.removeEventListener("delete-node", onDeleteNode);
    };
  }, []);

  const handleSearch = async () => {
    if (!search) return;
    const res = await fetch(
      `https://ygocdb.com/api/v0/?search=${encodeURIComponent(search)}`
    );
    const data = await res.json();
    setResults(data.result || []);
  };

  const onDrop = async (event) => {
    event.preventDefault();
    const rawData = JSON.parse(event.dataTransfer.getData("ygo-card"));
    try {
      const pRes = await fetch(
        `https://db.ygoprodeck.com/api/v7/cardinfo.php?name=${encodeURIComponent(
          rawData.en_name
        )}`
      );
      const pData = await pRes.json();
      const card = pData.data[0];
      const nodeId = `node-${Date.now()}`;

      setNodes((nds) =>
        nds.concat({
          id: nodeId,
          type: "cardNode",
          position: { x: event.clientX - 450, y: event.clientY - 250 },
          data: {
            nodeId,
            id: card.id,
            name: rawData.cn_name,
            image: card.card_images[0].image_url,
            enDesc: card.desc,
            // 新增分类字段
            type: card.type,
            race: card.race,
            attribute: card.attribute,
            archetype: card.archetype,
          },
        })
      );
    } catch (e) {
      console.error("API_FETCH_ERROR");
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        background: "#020617",
        color: "#f8fafc",
      }}
    >
      {/* 搜索 */}
      <div
        style={{
          width: "300px",
          borderRight: "1px solid #1e293b",
          padding: "20px",
          background: "rgba(15, 23, 42, 0.9)",
          zIndex: 5,
        }}
      >
        <h3
          style={{
            color: "#00d2ff",
            fontSize: "14px",
            letterSpacing: "2px",
            marginBottom: "15px",
          }}
        >
          DB_QUERY.SYS
        </h3>
        <input
          style={{
            width: "100%",
            background: "#0f172a",
            color: "#00d2ff",
            border: "1px solid #00d2ff",
            padding: "12px",
            borderRadius: "4px",
            outline: "none",
          }}
          placeholder="ENTER KEYWORD..."
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <div style={{ marginTop: "20px", overflowY: "auto", height: "75vh" }}>
          {results.map((c) => (
            <div
              key={c.id}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("ygo-card", JSON.stringify(c))
              }
              style={{
                padding: "12px",
                background: "rgba(30, 41, 59, 0.4)",
                marginBottom: "8px",
                cursor: "grab",
                fontSize: "12px",
                borderRadius: "4px",
                borderLeft: "3px solid #00d2ff",
              }}
            >
              {c.cn_name}
            </div>
          ))}
        </div>
      </div>

      {/* 画布 */}
      <div
        style={{ flex: 1 }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={(p) =>
            setEdges((eds) =>
              addEdge(
                {
                  ...p,
                  type: "custom",
                  animated: true,
                  markerEnd: { type: MarkerType.ArrowClosed, color: "#00d2ff" },
                },
                eds
              )
            )
          }
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
        >
          <Background color="#1e293b" variant="lines" gap={40} size={1} />
          <Controls />
        </ReactFlow>
      </div>

      {/* 回收站 */}
      <div
        style={{
          width: "240px",
          borderLeft: "1px solid #1e293b",
          padding: "20px",
          background: "rgba(15, 23, 42, 0.9)",
        }}
      >
        <h4
          style={{ color: "#ff0055", fontSize: "13px", marginBottom: "15px" }}
        >
          DUMP_STACK.LOG
        </h4>
        {history.map((item, i) => (
          <div
            key={i}
            onClick={() => {
              const nodeId = `node-${Date.now()}`;
              setNodes((nds) => [
                ...nds,
                {
                  id: nodeId,
                  type: "cardNode",
                  position: { x: 100, y: 100 },
                  data: { ...item, nodeId },
                },
              ]);
              setHistory((h) => h.filter((_, idx) => idx !== i));
            }}
            style={{
              padding: "10px",
              background: "rgba(255, 0, 85, 0.05)",
              border: "1px dashed #ff0055",
              marginBottom: "10px",
              cursor: "pointer",
              fontSize: "11px",
            }}
          >
            RESTORE: {item.name}
          </div>
        ))}
      </div>
    </div>
  );
}
