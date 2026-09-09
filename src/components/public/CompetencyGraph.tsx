import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Info,
  X,
  Target,
  BookOpen,
  CheckCircle2,
  Network,
  GitBranch,
  Compass,
  RefreshCw,
  Search
} from 'lucide-react';
import { Competency } from '../../types.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

export type GraphLayoutType = 'force' | 'radial' | 'tree';

export interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
  type: 'competency' | 'category_hub' | 'root_hub';
  mapped_courses?: number;
  mapped_trainers?: number;
  radius: number;
  color: string;
  initialX?: number;
  initialY?: number;
}

export interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
  type: 'cross_domain' | 'cluster_link' | 'prerequisite' | 'root_link';
  strength?: number;
}

interface CompetencyGraphProps {
  competencies: Competency[];
  onSelectCompetency?: (comp: Competency) => void;
  onNavigateToCourses?: (category?: string) => void;
}

// Category palette configuration
const CATEGORY_CONFIG: Record<
  string,
  { label: string; color: string; lightColor: string; bgClass: string; borderClass: string }
> = {
  Technical: {
    label: 'Technical',
    color: '#3b82f6', // blue
    lightColor: '#2563eb',
    bgClass: 'bg-blue-500/20 text-blue-300',
    borderClass: 'border-blue-500/40',
  },
  Compliance: {
    label: 'Compliance',
    color: '#f59e0b', // amber
    lightColor: '#d97706',
    bgClass: 'bg-amber-500/20 text-amber-300',
    borderClass: 'border-amber-500/40',
  },
  Leadership: {
    label: 'Leadership',
    color: '#10b981', // emerald
    lightColor: '#059669',
    bgClass: 'bg-emerald-500/20 text-emerald-300',
    borderClass: 'border-emerald-500/40',
  },
  'Digital Literacy': {
    label: 'Digital Literacy',
    color: '#a855f7', // purple
    lightColor: '#9333ea',
    bgClass: 'bg-purple-500/20 text-purple-300',
    borderClass: 'border-purple-500/40',
  },
  Operational: {
    label: 'Operational',
    color: '#6366f1', // indigo
    lightColor: '#4f46e5',
    bgClass: 'bg-indigo-500/20 text-indigo-300',
    borderClass: 'border-indigo-500/40',
  },
};

// Known inter-competency strategic relationships
const STRATEGIC_RELATIONSHIPS = [
  {
    source: 'comp_cloud_arch',
    target: 'comp_devops_ci',
    relationship: 'Infrastructure as Code & Automated Provisioning',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_cloud_arch',
    target: 'comp_ai_ops',
    relationship: 'Distributed Compute, Model Serving & GPU Pipelines',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_devops_ci',
    target: 'comp_data_gov',
    relationship: 'Automated CI/CD Compliance Scanning & Security Gates',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_data_gov',
    target: 'comp_ai_ops',
    relationship: 'Ethical AI Governance, Privacy & Regulatory Auditing',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_agile_lead',
    target: 'comp_devops_ci',
    relationship: 'Continuous Delivery Flow & Blameless Post-Mortem Culture',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_agile_lead',
    target: 'comp_data_gov',
    relationship: 'Enterprise Risk Management & Standard Operating Procedures',
    type: 'cross_domain' as const,
  },
  {
    source: 'comp_agile_lead',
    target: 'comp_cloud_arch',
    relationship: 'Architecture Governance & Technical Debt Reduction',
    type: 'cross_domain' as const,
  },
];

export const CompetencyGraph: React.FC<CompetencyGraphProps> = ({
  competencies,
  onSelectCompetency,
  onNavigateToCourses,
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphLink> | null>(null);

  const [graphLayout, setGraphLayout] = useState<GraphLayoutType>('force');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resetFeedback, setResetFeedback] = useState<boolean>(false);

  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 900,
    height: 520,
  });

  // Track container dimensions using ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      if (width > 0) {
        setDimensions({
          width: Math.max(width, 360),
          height: Math.min(Math.max(width * 0.58, 460), 600),
        });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Build Graph Nodes and Links from competencies
  const { nodes, links } = useMemo(() => {
    const rawNodes: GraphNode[] = [];
    const rawLinks: GraphLink[] = [];
    const compIdMap = new Set<string>();

    // 1. Collect Categories
    const categories: string[] = Array.from(
      new Set<string>(competencies.map((c) => c.category || 'General'))
    );

    // 2. Create Category Hub Nodes (Center points for each domain cluster)
    categories.forEach((cat) => {
      const cfg = CATEGORY_CONFIG[cat] || {
        color: '#06b6d4',
        lightColor: '#0891b2',
      };
      const hubId = `hub_${cat.toLowerCase().replace(/\s+/g, '_')}`;
      rawNodes.push({
        id: hubId,
        name: `${cat} Domain Hub`,
        code: `${cat.slice(0, 4).toUpperCase()}-HUB`,
        category: cat,
        description: `Central competency cluster coordinating all ${cat} training capabilities.`,
        type: 'category_hub',
        radius: 28,
        color: isLight ? cfg.lightColor : cfg.color,
      });
      compIdMap.add(hubId);
    });

    // 3. Create Competency Nodes
    competencies.forEach((comp) => {
      compIdMap.add(comp.id);
      const cfg = CATEGORY_CONFIG[comp.category] || {
        color: '#3b82f6',
        lightColor: '#2563eb',
      };
      rawNodes.push({
        id: comp.id,
        name: comp.name,
        code: comp.code,
        category: comp.category,
        description: comp.description,
        type: 'competency',
        mapped_courses: comp.mapped_courses || 1,
        mapped_trainers: comp.mapped_trainers || 1,
        radius: 21,
        color: isLight ? cfg.lightColor : cfg.color,
      });

      // Link competency to its Category Hub
      const hubId = `hub_${comp.category.toLowerCase().replace(/\s+/g, '_')}`;
      if (compIdMap.has(hubId)) {
        rawLinks.push({
          source: hubId,
          target: comp.id,
          relationship: `Belongs to ${comp.category} Framework`,
          type: 'cluster_link',
          strength: 0.8,
        });
      }
    });

    // 4. Add Cross-Domain Strategic Links
    STRATEGIC_RELATIONSHIPS.forEach((rel) => {
      if (compIdMap.has(rel.source) && compIdMap.has(rel.target)) {
        rawLinks.push({
          source: rel.source,
          target: rel.target,
          relationship: rel.relationship,
          type: rel.type,
          strength: 0.4,
        });
      }
    });

    // 5. Connect Category Hubs to each other
    for (let i = 0; i < categories.length; i++) {
      for (let j = i + 1; j < categories.length; j++) {
        const hubA = `hub_${categories[i].toLowerCase().replace(/\s+/g, '_')}`;
        const hubB = `hub_${categories[j].toLowerCase().replace(/\s+/g, '_')}`;
        if (compIdMap.has(hubA) && compIdMap.has(hubB)) {
          rawLinks.push({
            source: hubA,
            target: hubB,
            relationship: 'Cross-Disciplinary Alignment',
            type: 'cross_domain',
            strength: 0.15,
          });
        }
      }
    }

    return { nodes: rawNodes, links: rawLinks };
  }, [competencies, isLight]);

  // Connected nodes map for hover highlighting
  const connectedNodeIds = useMemo(() => {
    const active = hoveredNode || selectedNode;
    if (!active) return new Set<string>();
    const ids = new Set<string>([active.id]);
    links.forEach((link) => {
      const sourceId = typeof link.source === 'object' ? (link.source as GraphNode).id : link.source;
      const targetId = typeof link.target === 'object' ? (link.target as GraphNode).id : link.target;
      if (sourceId === active.id) ids.add(targetId);
      if (targetId === active.id) ids.add(sourceId);
    });
    return ids;
  }, [hoveredNode, selectedNode, links]);

  // Compute Layout Positions (Radial & Tree modes)
  const layoutPositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const width = dimensions.width;
    const height = dimensions.height;
    const cx = width / 2;
    const cy = height / 2;

    const categories: string[] = Array.from(
      new Set<string>(competencies.map((c) => c.category || 'General'))
    );

    if (graphLayout === 'radial') {
      // 1. RADIAL WHEEL LAYOUT
      // Category Hubs on an inner ring, Competencies on an outer ring
      const rHub = Math.min(width, height) * 0.25;
      const rComp = Math.min(width, height) * 0.42;

      categories.forEach((cat, catIdx) => {
        const hubId = `hub_${cat.toLowerCase().replace(/\s+/g, '_')}`;
        const angleCat = (catIdx / categories.length) * 2 * Math.PI - Math.PI / 2;
        map.set(hubId, {
          x: cx + rHub * Math.cos(angleCat),
          y: cy + rHub * Math.sin(angleCat),
        });

        const compList = competencies.filter((c) => (c.category || 'General') === cat);
        const wedgeSpread = (2 * Math.PI) / categories.length;
        const subArc = wedgeSpread * 0.7;

        compList.forEach((c, cIdx) => {
          let angleComp = angleCat;
          if (compList.length > 1) {
            angleComp = angleCat - subArc / 2 + (cIdx / (compList.length - 1)) * subArc;
          }
          map.set(c.id, {
            x: cx + rComp * Math.cos(angleComp),
            y: cy + rComp * Math.sin(angleComp),
          });
        });
      });
    } else if (graphLayout === 'tree') {
      // 2. HIERARCHICAL TREE / LANES LAYOUT
      // 2 Columns: Left column = Category Hubs, Right column = Competencies
      const leftX = width * 0.22;
      const rightX = width * 0.72;

      const totalItems = competencies.length;
      let globalIndex = 0;

      categories.forEach((cat, catIdx) => {
        const hubId = `hub_${cat.toLowerCase().replace(/\s+/g, '_')}`;
        const catComps = competencies.filter((c) => (c.category || 'General') === cat);

        // Position category hub in left lane
        const hubY = ((catIdx + 0.6) / categories.length) * (height - 80) + 40;
        map.set(hubId, { x: leftX, y: hubY });

        // Position its competencies on the right lane
        catComps.forEach((c) => {
          const compY = ((globalIndex + 0.5) / Math.max(totalItems, 1)) * (height - 80) + 40;
          map.set(c.id, { x: rightX, y: compY });
          globalIndex++;
        });
      });
    }

    return map;
  }, [graphLayout, dimensions, competencies]);

  // Main D3 Rendering Effect
  useEffect(() => {
    if (!svgRef.current || dimensions.width === 0 || dimensions.height === 0 || nodes.length === 0)
      return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clean previous render

    const width = dimensions.width;
    const height = dimensions.height;

    // Define defs for filters and markers
    const defs = svg.append('defs');

    // Drop shadow
    const filter = defs.append('filter').attr('id', 'node-shadow').attr('height', '130%');
    filter
      .append('feDropShadow')
      .attr('dx', '0')
      .attr('dy', '2')
      .attr('stdDeviation', '4')
      .attr('flood-color', isLight ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.5)');

    // Root zoom container
    const g = svg.append('g').attr('class', 'graph-root-group');

    // Setup zoom
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 2.5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    // Prepare deep clones of nodes and links
    const simNodes: GraphNode[] = nodes.map((d) => {
      const pos = layoutPositions.get(d.id);
      return {
        ...d,
        x: pos ? pos.x : width / 2 + (Math.random() - 0.5) * 100,
        y: pos ? pos.y : height / 2 + (Math.random() - 0.5) * 100,
        initialX: pos ? pos.x : width / 2,
        initialY: pos ? pos.y : height / 2,
      };
    });

    const simLinks: GraphLink[] = links.map((d) => ({ ...d }));

    // Link groups & paths
    const linkGroup = g.append('g').attr('class', 'links-group');
    const linkPath = linkGroup
      .selectAll<SVGPathElement, GraphLink>('path')
      .data(simLinks)
      .join('path')
      .attr('fill', 'none')
      .attr('stroke', (d) => {
        if (d.type === 'cluster_link') {
          return isLight ? '#94a3b8' : 'rgba(255,255,255,0.22)';
        }
        return isLight ? '#3b82f6' : 'rgba(96,165,250,0.45)';
      })
      .attr('stroke-width', (d) => (d.type === 'cluster_link' ? 2 : 1.5))
      .attr('stroke-dasharray', (d) => (d.type === 'cross_domain' ? '4 3' : 'none'))
      .attr('stroke-opacity', 0.85);

    // Node groups
    const nodeGroup = g.append('g').attr('class', 'nodes-group');
    const node = nodeGroup
      .selectAll<SVGGElement, GraphNode>('g')
      .data(simNodes)
      .join('g')
      .attr('class', 'node-item cursor-pointer')
      .attr('id', (d) => `graph-node-${d.id}`);

    // Helper: calculate link path string
    const calculatePath = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      type: string
    ): string => {
      if (graphLayout === 'tree') {
        // Horizontal cubic bezier curve
        const midX = (x1 + x2) / 2;
        return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
      }
      if (graphLayout === 'radial') {
        if (type === 'cross_domain') {
          // Curve towards the center for cross-domain chord effect
          const cx = width / 2;
          const cy = height / 2;
          const qx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.4;
          const qy = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.4;
          return `M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}`;
        }
      }
      // Default straight line
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    };

    // DRAG BEHAVIOR
    let simulation: d3.Simulation<GraphNode, GraphLink> | null = null;

    if (graphLayout === 'force') {
      simulation = d3
        .forceSimulation<GraphNode>(simNodes)
        .force(
          'link',
          d3
            .forceLink<GraphNode, GraphLink>(simLinks)
            .id((d) => d.id)
            .distance((d) => {
              if (d.type === 'cluster_link') return 75;
              if (d.type === 'cross_domain') return 145;
              return 100;
            })
            .strength((d) => d.strength || 0.5)
        )
        .force(
          'charge',
          d3
            .forceManyBody()
            .strength((d) => ((d as GraphNode).type === 'category_hub' ? -400 : -240))
        )
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force(
          'collision',
          d3
            .forceCollide()
            .radius((d) => (d as GraphNode).radius + 18)
            .iterations(2)
        )
        .alphaDecay(0.028);

      simulationRef.current = simulation;

      simulation.on('tick', () => {
        linkPath.attr('d', (d) => {
          const s = d.source as GraphNode;
          const t = d.target as GraphNode;
          return calculatePath(s.x || 0, s.y || 0, t.x || 0, t.y || 0, d.type);
        });

        node.attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);
      });

      const drag = d3
        .drag<SVGGElement, GraphNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation?.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation?.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        });

      node.call(drag);
    } else {
      // STATIC / GEOMETRIC LAYOUTS (Radial & Tree)
      // Stop any background simulation
      if (simulationRef.current) {
        simulationRef.current.stop();
        simulationRef.current = null;
      }

      // Smooth transition to deterministic geometric positions
      simNodes.forEach((d) => {
        const pos = layoutPositions.get(d.id);
        if (pos) {
          d.x = pos.x;
          d.y = pos.y;
        }
      });

      node
        .transition()
        .duration(650)
        .ease(d3.easeCubicOut)
        .attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);

      linkPath
        .transition()
        .duration(650)
        .ease(d3.easeCubicOut)
        .attr('d', (d) => {
          const sId = typeof d.source === 'object' ? (d.source as GraphNode).id : d.source;
          const tId = typeof d.target === 'object' ? (d.target as GraphNode).id : d.target;
          const s = simNodes.find((n) => n.id === sId);
          const t = simNodes.find((n) => n.id === tId);
          return calculatePath(s?.x || 0, s?.y || 0, t?.x || 0, t?.y || 0, d.type);
        });

      // Allow dragging in geometric modes with live path updates
      const geoDrag = d3
        .drag<SVGGElement, GraphNode>()
        .on('drag', (event, d) => {
          d.x = event.x;
          d.y = event.y;
          d3.select(event.sourceEvent.currentTarget.parentNode).attr(
            'transform',
            `translate(${d.x},${d.y})`
          );
          linkPath.attr('d', (l) => {
            const sId = typeof l.source === 'object' ? (l.source as GraphNode).id : l.source;
            const tId = typeof l.target === 'object' ? (l.target as GraphNode).id : l.target;
            const s = simNodes.find((n) => n.id === sId);
            const t = simNodes.find((n) => n.id === tId);
            return calculatePath(s?.x || 0, s?.y || 0, t?.x || 0, t?.y || 0, l.type);
          });
        });

      node.call(geoDrag);
    }

    // Outer pulsating halo for Category Hubs
    node
      .filter((d) => d.type === 'category_hub')
      .append('circle')
      .attr('r', (d) => d.radius + 6)
      .attr('fill', 'none')
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.4)
      .attr('stroke-dasharray', '3 3');

    // Main circle body
    node
      .append('circle')
      .attr('r', (d) => d.radius)
      .attr('fill', (d) => {
        if (d.type === 'category_hub') return d.color;
        return isLight ? '#ffffff' : '#141622';
      })
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', (d) => (d.type === 'category_hub' ? 3 : 2.5))
      .attr('filter', 'url(#node-shadow)');

    // Inner icon symbol
    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', (d) => {
        if (d.type === 'category_hub') return '#ffffff';
        return d.color;
      })
      .attr('font-size', (d) => (d.type === 'category_hub' ? '12px' : '10px'))
      .attr('font-weight', '700')
      .attr('font-family', 'monospace')
      .attr('pointer-events', 'none')
      .text((d) => {
        if (d.type === 'category_hub') return '★';
        return d.code.split('-')[1] || d.code.slice(0, 3);
      });

    // Node Title underneath
    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', (d) => d.radius + 14)
      .attr('fill', isLight ? '#0f172a' : '#f8fafc')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('pointer-events', 'none')
      .text((d) => {
        if (d.name.length > 20) return d.name.slice(0, 18) + '…';
        return d.name;
      });

    // Subtitle code
    node
      .filter((d) => d.type === 'competency')
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', (d) => d.radius + 26)
      .attr('fill', isLight ? '#64748b' : 'rgba(255,255,255,0.5)')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('pointer-events', 'none')
      .text((d) => d.code);

    // Mouse Interaction Handlers
    node
      .on('mouseenter', (_event, d) => setHoveredNode(d))
      .on('mouseleave', () => setHoveredNode(null))
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
        if (onSelectCompetency && d.type === 'competency') {
          const comp = competencies.find((c) => c.id === d.id);
          if (comp) onSelectCompetency(comp);
        }
      });

    svg.on('click', () => setSelectedNode(null));

    return () => {
      simulation?.stop();
    };
  }, [dimensions, nodes, links, graphLayout, layoutPositions, isLight, competencies, onSelectCompetency]);

  // Update visual opacity / highlighting on search, filter, or hover
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    const hasActiveSelection = Boolean(
      hoveredNode || selectedNode || filterCategory !== 'ALL' || searchQuery.trim()
    );

    svg.selectAll<SVGGElement, GraphNode>('.node-item').each(function (d) {
      let isDimmed = false;

      if (filterCategory !== 'ALL' && d.category !== filterCategory) {
        isDimmed = true;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match = d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
        if (!match) isDimmed = true;
      }

      if (hoveredNode || selectedNode) {
        const isConnected = connectedNodeIds.has(d.id);
        if (!isConnected) isDimmed = true;
      }

      d3.select(this)
        .transition()
        .duration(200)
        .style('opacity', isDimmed ? 0.2 : 1);
    });

    svg.selectAll<SVGPathElement, GraphLink>('.links-group path').each(function (d) {
      const sourceId = typeof d.source === 'object' ? (d.source as GraphNode).id : d.source;
      const targetId = typeof d.target === 'object' ? (d.target as GraphNode).id : d.target;

      let linkActive = true;
      if (hasActiveSelection) {
        const activeNodeId = hoveredNode?.id || selectedNode?.id;
        if (activeNodeId) {
          linkActive = sourceId === activeNodeId || targetId === activeNodeId;
        }
      }

      d3.select(this)
        .transition()
        .duration(200)
        .attr('stroke-opacity', linkActive ? 0.9 : 0.08)
        .attr('stroke-width', linkActive ? (d.type === 'cluster_link' ? 2.5 : 2) : 1);
    });
  }, [hoveredNode, selectedNode, connectedNodeIds, filterCategory, searchQuery]);

  // ZOOM CONTROLS
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 1.3);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 0.77);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(450)
      .call(zoomRef.current.transform, d3.zoomIdentity);
  };

  // FULL INITIAL STATE RESET FUNCTION
  const handleResetAll = useCallback(() => {
    // 1. Reset all filters and search query
    setSearchQuery('');
    setFilterCategory('ALL');

    // 2. Clear selections
    setSelectedNode(null);
    setHoveredNode(null);

    // 3. Reset zoom & pan to identity
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(500)
        .call(zoomRef.current.transform, d3.zoomIdentity);
    }

    // 4. If in Force mode, unfix nodes and restart simulation to return to natural center
    if (graphLayout === 'force' && simulationRef.current) {
      simulationRef.current.nodes().forEach((d) => {
        d.fx = null;
        d.fy = null;
      });
      simulationRef.current.alpha(1).restart();
    }

    // 5. Show user feedback pill
    setResetFeedback(true);
    setTimeout(() => setResetFeedback(false), 2400);
  }, [graphLayout]);

  // Find relationships for the selected node
  const selectedNodeRelationships = useMemo(() => {
    if (!selectedNode) return [];
    return links
      .filter((link) => {
        const sourceId = typeof link.source === 'object' ? (link.source as GraphNode).id : link.source;
        const targetId = typeof link.target === 'object' ? (link.target as GraphNode).id : link.target;
        return sourceId === selectedNode.id || targetId === selectedNode.id;
      })
      .map((link) => {
        const sourceId = typeof link.source === 'object' ? (link.source as GraphNode).id : link.source;
        const targetId = typeof link.target === 'object' ? (link.target as GraphNode).id : link.target;
        const otherId = sourceId === selectedNode.id ? targetId : sourceId;
        const otherNode = nodes.find((n) => n.id === otherId);
        return {
          otherNode,
          relationship: link.relationship,
          type: link.type,
        };
      });
  }, [selectedNode, links, nodes]);

  const categories: string[] = useMemo(() => {
    return Array.from(new Set<string>(competencies.map((c) => c.category)));
  }, [competencies]);

  return (
    <div
      id="competency-force-graph-container"
      ref={containerRef}
      className={`relative w-full rounded-3xl overflow-hidden border shadow-2xl transition-all ${
        isLight
          ? 'bg-slate-50/90 border-slate-200 text-slate-900 shadow-slate-200/50'
          : 'bg-[#0b0c12]/90 border-white/10 text-white shadow-black/40 backdrop-blur-2xl'
      }`}
    >
      {/* Top Header & Interactive Filter Bar */}
      <div
        className={`p-4 sm:p-5 border-b flex flex-col gap-3 backdrop-blur-md ${
          isLight ? 'border-slate-200 bg-white/80' : 'border-white/10 bg-white/5'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              {graphLayout === 'force' ? (
                <Network className="w-4 h-4" />
              ) : graphLayout === 'radial' ? (
                <Compass className="w-4 h-4" />
              ) : (
                <GitBranch className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold tracking-tight">
                  Competency Relationship Visualization
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                    isLight ? 'bg-blue-100 text-blue-700' : 'bg-blue-500/20 text-blue-300'
                  }`}
                >
                  {graphLayout === 'force'
                    ? 'Physics Network'
                    : graphLayout === 'radial'
                    ? 'Radial Wheel'
                    : 'Hierarchy Tree'}
                </span>
              </div>
              <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                {graphLayout === 'force'
                  ? 'Dynamic force-directed simulation with multi-body repulsion and spring equilibrium.'
                  : graphLayout === 'radial'
                  ? 'Concentric circular hub-and-spoke layout with curved relationship chord arcs.'
                  : 'Structured domain tree showing clean left-to-right hierarchy from category hubs to competencies.'}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons: Layout Switcher + Reset Initial State Button */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Graph Layout Selector */}
            <div
              className={`p-1 rounded-2xl border flex items-center gap-1 backdrop-blur-md ${
                isLight ? 'bg-slate-100/90 border-slate-300' : 'bg-white/5 border-white/10'
              }`}
            >
              <button
                id="graph-type-force-btn"
                onClick={() => setGraphLayout('force')}
                title="Force Network: Organic physics-based layout"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  graphLayout === 'force'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Force Network</span>
                <span className="sm:hidden">Force</span>
              </button>

              <button
                id="graph-type-radial-btn"
                onClick={() => setGraphLayout('radial')}
                title="Radial Wheel: Circular hub-and-spoke with chord arcs"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  graphLayout === 'radial'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Radial Wheel</span>
                <span className="sm:hidden">Radial</span>
              </button>

              <button
                id="graph-type-tree-btn"
                onClick={() => setGraphLayout('tree')}
                title="Hierarchy Tree: Organized domain lanes with smooth bezier branches"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  graphLayout === 'tree'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hierarchy Tree</span>
                <span className="sm:hidden">Tree</span>
              </button>
            </div>

            {/* RESET GRAPH TO INITIAL STATE BUTTON */}
            <button
              id="graph-reset-initial-state-btn"
              onClick={handleResetAll}
              title="Reset graph zoom, clear all search filters, and recenter nodes to initial state"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 border ${
                resetFeedback
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 hover:border-slate-400'
                  : 'bg-white/10 hover:bg-white/15 text-white border-white/15 hover:border-white/25'
              }`}
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetFeedback ? 'animate-spin' : ''}`} />
              <span>{resetFeedback ? 'Reset Complete!' : 'Reset Graph'}</span>
            </button>
          </div>
        </div>

        {/* Secondary Bar: Search & Category Filter Pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-current/10">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto py-0.5">
            <span className={`text-[11px] font-semibold mr-1 shrink-0 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              Filter Domain:
            </span>
            <button
              onClick={() => setFilterCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors shrink-0 ${
                filterCategory === 'ALL'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isLight
                  ? 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              All Domains
            </button>
            {categories.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat];
              const isActive = filterCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isLight
                      ? 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
                      : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: cfg?.color || '#3b82f6' }}
                  />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search graph nodes..."
              className={`pl-8 pr-6 py-1.5 rounded-xl text-xs outline-none transition-all w-full sm:w-48 ${
                isLight
                  ? 'bg-slate-100 border border-slate-300 text-slate-900 focus:border-blue-500 placeholder:text-slate-400'
                  : 'bg-white/5 border border-white/15 text-white focus:border-blue-500 placeholder:text-white/40'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs opacity-60 hover:opacity-100"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full overflow-hidden" style={{ height: `${dimensions.height}px` }}>
        <svg
          id="competency-d3-svg"
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          className="w-full h-full select-none"
        />

        {/* Reset Confirmation Floating Banner */}
        {resetFeedback && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-xl flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Graph reset to initial state (zoom, filters & positions)</span>
          </div>
        )}

        {/* Floating Zoom & Canvas Controls */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-10">
          <button
            id="d3-zoom-in-btn"
            onClick={handleZoomIn}
            aria-label="Zoom In"
            title="Zoom In"
            className={`p-2 rounded-xl backdrop-blur-md border shadow-lg transition-transform active:scale-95 ${
              isLight
                ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                : 'bg-black/60 border-white/15 text-white/80 hover:text-white hover:bg-black/80'
            }`}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            id="d3-zoom-out-btn"
            onClick={handleZoomOut}
            aria-label="Zoom Out"
            title="Zoom Out"
            className={`p-2 rounded-xl backdrop-blur-md border shadow-lg transition-transform active:scale-95 ${
              isLight
                ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                : 'bg-black/60 border-white/15 text-white/80 hover:text-white hover:bg-black/80'
            }`}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            id="d3-zoom-reset-btn"
            onClick={handleResetZoom}
            aria-label="Reset Zoom Level"
            title="Recenter Zoom"
            className={`p-2 rounded-xl backdrop-blur-md border shadow-lg transition-transform active:scale-95 ${
              isLight
                ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                : 'bg-black/60 border-white/15 text-white/80 hover:text-white hover:bg-black/80'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Legend Overlay at Top Left */}
        <div
          className={`absolute top-4 left-4 p-3 rounded-2xl backdrop-blur-xl border text-[11px] shadow-lg pointer-events-none hidden sm:block ${
            isLight ? 'bg-white/85 border-slate-200/90 text-slate-700' : 'bg-black/60 border-white/10 text-white/80'
          }`}
        >
          <div className="font-semibold text-xs mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>
              {graphLayout === 'force'
                ? 'Network Topology'
                : graphLayout === 'radial'
                ? 'Radial Wheel Structure'
                : 'Hierarchical Domain Tree'}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
              <span>★ Category Domain Hubs</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full border-2 border-indigo-400 inline-block" />
              <span>Competency Capabilities</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 border-t border-dashed border-blue-400 inline-block" />
              <span>Strategic Cross-Domain Synergies</span>
            </div>
          </div>
          <div className="mt-2 pt-1.5 border-t border-current/10 text-[10px] opacity-70">
            Click any node to inspect links • Drag to reposition
          </div>
        </div>

        {/* Selected Node Inspector Drawer */}
        {selectedNode && (
          <div
            id="selected-node-inspector"
            className={`absolute top-4 right-4 w-80 max-w-[calc(100%-2rem)] max-h-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-4 border shadow-2xl backdrop-blur-2xl z-20 transition-all animate-in fade-in slide-in-from-right-4 duration-200 ${
              isLight ? 'bg-white/95 border-slate-200 text-slate-900' : 'bg-[#0e1018]/95 border-white/15 text-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono text-white"
                  style={{ backgroundColor: selectedNode.color }}
                >
                  {selectedNode.code}
                </span>
                <span className={`text-xs font-semibold ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                  {selectedNode.category}
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded-lg hover:bg-current/10 transition-colors opacity-60 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h4 className="text-sm font-bold leading-snug mb-1">{selectedNode.name}</h4>
            <p className={`text-xs leading-relaxed mb-3 ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
              {selectedNode.description}
            </p>

            {/* Metrics */}
            {selectedNode.type === 'competency' && (
              <div
                className={`p-2.5 rounded-xl mb-3 flex items-center justify-between text-xs font-medium border ${
                  isLight ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-white/5 border-white/10 text-white/80'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                  <span>{selectedNode.mapped_courses || 1} Mapped Course</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{selectedNode.mapped_trainers || 1} Verified Trainer</span>
                </div>
              </div>
            )}

            {/* Connected Relationships */}
            <div className="mb-3">
              <div
                className={`text-[11px] font-bold uppercase tracking-wider mb-2 font-mono ${
                  isLight ? 'text-slate-500' : 'text-white/50'
                }`}
              >
                Connected Relationships ({selectedNodeRelationships.length}):
              </div>

              {selectedNodeRelationships.length === 0 ? (
                <div className="text-xs opacity-60 italic">No direct links configured.</div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedNodeRelationships.map((rel, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        if (rel.otherNode) setSelectedNode(rel.otherNode);
                      }}
                      className={`p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                          : 'bg-white/5 hover:bg-white/10 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-semibold truncate text-[11px]">
                          {rel.otherNode?.name || 'Related Node'}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: rel.otherNode?.color || '#3b82f6' }}
                        />
                      </div>
                      <div className={`text-[10px] leading-tight ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                        {rel.relationship}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="pt-2 border-t border-current/10 flex items-center gap-2">
              {onNavigateToCourses && (
                <button
                  onClick={() => onNavigateToCourses(selectedNode.category)}
                  className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Find Related Courses
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Info Bar */}
      <div
        className={`px-4 sm:px-6 py-3 border-t flex flex-col sm:flex-row items-center justify-between text-[11px] gap-2 ${
          isLight ? 'border-slate-200 bg-slate-100/80 text-slate-500' : 'border-white/10 bg-white/2 text-white/50'
        }`}
      >
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>
            {graphLayout === 'force'
              ? 'Multi-body force simulation with physics springs & drag interaction.'
              : graphLayout === 'radial'
              ? 'Concentric wheel layout grouping competencies around category hubs with chord arcs.'
              : 'Left-to-right domain tree rendering hierarchical capability flows with smooth bezier branches.'}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span>{nodes.length} nodes</span>
          <span className="opacity-40">•</span>
          <span>{links.length} relationships</span>
          <span className="opacity-40">•</span>
          <button
            onClick={handleResetAll}
            className="text-blue-500 hover:text-blue-600 font-sans font-semibold underline underline-offset-2"
          >
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
};
