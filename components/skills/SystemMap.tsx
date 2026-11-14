"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import type { ProjectSystemMap } from "@/lib/projects";
import SkillIcon from "@/components/SkillIcon";

interface SystemMapProps {
  map: ProjectSystemMap;
  title: string;
}

export default function SystemMap({ map, title }: SystemMapProps) {
  const [isInView, setIsInView] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [trafficActive, setTrafficActive] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapUid = useId().replace(/:/g, "_");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { layers, edges, boundaryLabel, boundaryFromLayer, annotation, ariaAlternative } = map;
  const layerCount = layers.length;

  const vbWidth = 860;
  const vbHeight = 290;

  // Distribute layers horizontally with generous inter-node gaps
  const nodeCoords = new Map<string, { x: number; y: number; width: number; height: number }>();

  // Determine width allocations: nodes get 136px - 144px width, leaving 85px - 95px gap between layers
  const nodeWidth = 142;
  const totalNodeWidth = layerCount * nodeWidth;
  const totalMarginAndGaps = vbWidth - totalNodeWidth;
  const sideMargin = 30;
  const gapX = layerCount > 1 ? (totalMarginAndGaps - sideMargin * 2) / (layerCount - 1) : 0;

  layers.forEach((layer, layerIdx) => {
    const curX = sideMargin + layerIdx * (nodeWidth + gapX);
    const nodeCount = layer.nodes.length;

    layer.nodes.forEach((node, nodeIdx) => {
      let nodeH = node.subnodes && node.subnodes.length > 0 ? 120 : 80;
      let nodeY: number;

      if (nodeCount > 1) {
        nodeH = 72;
        const gapY = 22;
        const totalStackH = nodeCount * nodeH + (nodeCount - 1) * gapY;
        const startY = (vbHeight - totalStackH) / 2 + 6;
        nodeY = startY + nodeIdx * (nodeH + gapY);
      } else {
        nodeY = (vbHeight - nodeH) / 2 + 6;
      }

      nodeCoords.set(node.id, {
        x: curX,
        y: nodeY,
        width: nodeWidth,
        height: nodeH,
      });
    });
  });

  // Calculate boundary box coordinates
  let bBox: { x: number; y: number; width: number; height: number } | null = null;
  if (boundaryLabel) {
    if (boundaryFromLayer !== undefined && boundaryFromLayer < layers.length) {
      const boundaryLayers = layers.slice(boundaryFromLayer);
      const allBoundaryNodes = boundaryLayers.flatMap((l) => l.nodes);
      const xs = allBoundaryNodes.map((n) => nodeCoords.get(n.id)?.x ?? vbWidth);
      const rights = allBoundaryNodes.map((n) => {
        const b = nodeCoords.get(n.id);
        return (b?.x ?? 0) + (b?.width ?? 0);
      });
      const minX = Math.min(...xs) - 16;
      const maxX = Math.max(...rights) + 16;
      bBox = {
        x: minX,
        y: 18,
        width: maxX - minX,
        height: vbHeight - 34,
      };
    } else {
      bBox = {
        x: 14,
        y: 18,
        width: vbWidth - 28,
        height: vbHeight - 34,
      };
    }
  }

  // Check if an edge is connected to the currently hovered node
  const isEdgeConnected = (from: string, to: string) => {
    if (!hoveredNodeId) return true;
    return from === hoveredNodeId || to === hoveredNodeId;
  };

  return (
    <div className="system-map-root" ref={containerRef}>
      <div className="system-map-header">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="map-badge">Architecture Blueprint</span>
          <button
            type="button"
            className="traffic-toggle-btn font-mono"
            onClick={() => setTrafficActive((prev) => !prev)}
            title="Toggle simulated packet flow"
            aria-pressed={trafficActive}
          >
            <span className={`traffic-dot${trafficActive ? " active" : ""}`} />
            <span>{trafficActive ? "Traffic Sim On" : "Simulate Traffic"}</span>
          </button>
        </div>
        {annotation && <span className="map-annotation">{annotation}</span>}
      </div>

      <svg
        className={`system-map-svg${isInView ? " in-view" : ""}`}
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        role="img"
        aria-label={ariaAlternative || `${title} system architecture map`}
      >
        <defs>
          <marker
            id={`arrow-${mapUid}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--signal)" />
          </marker>
        </defs>

        {/* Boundary box if specified */}
        {bBox && boundaryLabel && (
          <g className="map-boundary-group">
            <rect
              x={bBox.x}
              y={bBox.y}
              width={bBox.width}
              height={bBox.height}
              rx="12"
              fill="rgb(var(--ink-rgb) / .015)"
              stroke="var(--line)"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <rect
              x={bBox.x + 16}
              y={bBox.y - 9}
              width={boundaryLabel.length * 8 + 22}
              height="20"
              rx="10"
              fill="var(--bg)"
              stroke="var(--line)"
              strokeWidth="1"
            />
            <text
              x={bBox.x + 27}
              y={bBox.y + 5}
              fill="var(--mute)"
              fontSize="10.5"
              fontFamily="var(--font-mono), monospace"
              letterSpacing="0.04em"
            >
              {boundaryLabel}
            </text>
          </g>
        )}

        {/* Edges */}
        <g className="map-edges-group">
          {edges.map((edge, idx) => {
            const fromBox = nodeCoords.get(edge.from);
            const toBox = nodeCoords.get(edge.to);
            if (!fromBox || !toBox) return null;

            const isVertical = Math.abs(fromBox.x - toBox.x) < 20;
            let startX: number;
            let startY: number;
            let endX: number;
            let endY: number;
            let pathD: string;
            let midX: number;
            let midY: number;

            if (isVertical) {
              startX = fromBox.x + fromBox.width / 2;
              startY = fromBox.y + fromBox.height;
              endX = toBox.x + toBox.width / 2;
              endY = toBox.y;
              midX = startX;
              midY = (startY + endY) / 2;
              pathD = `M ${startX} ${startY} L ${endX} ${endY - 3}`;
            } else {
              startX = fromBox.x + fromBox.width;
              startY = fromBox.y + fromBox.height / 2;
              endX = toBox.x;
              endY = toBox.y + toBox.height / 2;
              midX = (startX + endX) / 2;
              midY = (startY + endY) / 2;
              pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX - 3} ${endY}`;
            }

            const active = isEdgeConnected(edge.from, edge.to);

            return (
              <g
                key={`${edge.from}->${edge.to}`}
                className={`map-edge-item${active ? " active" : " dimmed"}`}
                style={{
                  ["--edge-delay" as string]: `${idx * 110}ms`,
                }}
              >
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--signal)"
                  strokeWidth={hoveredNodeId && active ? "2.5" : "1.8"}
                  markerEnd={`url(#arrow-${mapUid})`}
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={isInView ? "0" : "1"}
                  className="edge-draw-path"
                />
                {trafficActive && isInView && active && (
                  <circle r="3" fill="var(--signal)" opacity="0.95">
                    <animateMotion
                      dur={`${2.2 + (idx % 3) * 0.4}s`}
                      repeatCount="indefinite"
                      path={pathD}
                      keyPoints="0;1"
                      keyTimes="0;1"
                    />
                  </circle>
                )}
                {edge.label && (
                  <g transform={`translate(${midX}, ${midY - 8})`}>
                    <rect
                      x={-edge.label.length * 3.6 - 7}
                      y="-8"
                      width={edge.label.length * 7.2 + 14}
                      height="16"
                      rx="4"
                      fill="var(--bg)"
                      stroke="var(--line)"
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      y="4"
                      fill="var(--signal)"
                      fontSize="9.5"
                      fontFamily="var(--font-mono), monospace"
                      fontWeight="600"
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* Nodes */}
        <g className="map-nodes-group">
          {layers.map((layer) =>
            layer.nodes.map((node) => {
              const box = nodeCoords.get(node.id);
              if (!box) return null;

              const isHovered = hoveredNodeId === node.id;
              const isDimmed = hoveredNodeId !== null && !isHovered && !isEdgeConnected(node.id, hoveredNodeId);

              return (
                <g
                  key={node.id}
                  className={`map-node-group${isHovered ? " hovered" : ""}${isDimmed ? " dimmed" : ""}`}
                  transform={`translate(${box.x}, ${box.y})`}
                  tabIndex={0}
                  role="group"
                  aria-label={node.ariaText ?? `${node.label}: ${node.subtext ?? ""}`}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onFocus={() => setHoveredNodeId(node.id)}
                  onBlur={() => setHoveredNodeId(null)}
                >
                  {/* Node outer box */}
                  <rect
                    width={box.width}
                    height={box.height}
                    rx="8"
                    className="map-node-rect"
                    fill="rgb(var(--bg-rgb) / .92)"
                    stroke={isHovered ? "var(--signal)" : "var(--line)"}
                    strokeWidth={isHovered ? "1.75" : "1"}
                  />

                  {/* Header bar with icon and title */}
                  <foreignObject x="8" y="7" width={box.width - 16} height={box.height - 14}>
                    <div className="map-node-content">
                      <div className="map-node-head">
                        {node.icons && node.icons.length > 0 ? (
                          <span className="map-node-icons-row">
                            {node.icons.map((ic) => (
                              <span key={ic} className="map-node-icon">
                                <SkillIcon name={ic} />
                              </span>
                            ))}
                          </span>
                        ) : node.icon ? (
                          <span className="map-node-icon">
                            <SkillIcon name={node.icon} />
                          </span>
                        ) : null}
                        <span className="map-node-title">{node.label}</span>
                      </div>

                      {node.subtext && <div className="map-node-subtext">{node.subtext}</div>}

                      {/* Sub-nodes list if present */}
                      {node.subnodes && node.subnodes.length > 0 && (
                        <div className="map-subnodes-list">
                          {node.subnodes.map((sub, sIdx) => (
                            <div key={sIdx} className="map-subnode-pill">
                              <span className="subnode-dot" />
                              <span className="subnode-name">{sub.label}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </foreignObject>
                </g>
              );
            })
          )}
        </g>
      </svg>
    </div>
  );
}
