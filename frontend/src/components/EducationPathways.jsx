import { useEffect, useMemo, useState } from 'react'
import PATHWAYS from '../data/educationPathways'

const TYPE_CONFIG = {
  level: { accent: '#16a34a', badge: 'LEVEL' },
  stream: { accent: '#2563eb', badge: 'STREAM' },
  degree: { accent: '#7c3aed', badge: 'DEGREE' },
  branch: { accent: '#0891b2', badge: 'BRANCH' },
  pg: { accent: '#ea580c', badge: 'PG' },
  research: { accent: '#9333ea', badge: 'RESEARCH' },
  career: { accent: '#dc2626', badge: 'CAREER' },
  careers: { accent: '#db2777', badge: 'CAREERS' },
  job: { accent: '#059669', badge: 'JOB' },
  cert: { accent: '#ca8a04', badge: 'CERT' },
  certs: { accent: '#ca8a04', badge: 'CERTS' },
  note: { accent: '#64748b', badge: 'INFO' },
  super: { accent: '#b91c1c', badge: 'SPECIALITY' },
  upgrade: { accent: '#0284c7', badge: 'LATERAL' },
}

function buildMatchSet(nodes, term) {
  const matchSet = new Set()
  if (!term) return matchSet
  const lowerTerm = term.toLowerCase()

  function addAllDescendants(nodeList, path) {
    for (let i = 0; i < nodeList.length; i++) {
      const childPath = path ? `${path}-${i}` : `${i}`
      matchSet.add(childPath)
      if (nodeList[i].children) {
        addAllDescendants(nodeList[i].children, childPath)
      }
    }
  }

  function walk(nodeList, path) {
    let anyMatch = false
    for (let i = 0; i < nodeList.length; i++) {
      const n = nodeList[i]
      const nodePath = path ? `${path}-${i}` : `${i}`
      const selfMatch =
        (n.label && n.label.toLowerCase().includes(lowerTerm)) ||
        (n.exam && n.exam.toLowerCase().includes(lowerTerm)) ||
        (n.note && n.note.toLowerCase().includes(lowerTerm)) ||
        (n.colleges && n.colleges.some((c) => c.toLowerCase().includes(lowerTerm)))

      let childMatch = false
      if (n.children && n.children.length > 0) {
        childMatch = walk(n.children, nodePath)
      }

      if (selfMatch || childMatch) {
        matchSet.add(nodePath)
        anyMatch = true
        const parts = nodePath.split('-')
        for (let j = 1; j < parts.length; j++) {
          matchSet.add(parts.slice(0, j).join('-'))
        }
        if (selfMatch && n.children) {
          addAllDescendants(n.children, nodePath)
        }
      }
    }
    return anyMatch
  }

  walk(nodes, '')
  return matchSet
}

function SalaryBadge({ salary }) {
  if (!salary || (!salary.entry && !salary.mid && !salary.senior)) return null
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {salary.entry ? (
        <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-micro text-foreground">
          Entry: ₹{salary.entry}
        </span>
      ) : null}
      {salary.mid ? (
        <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-micro text-muted-foreground">
          Mid: ₹{salary.mid}
        </span>
      ) : null}
      {salary.senior ? (
        <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-micro text-muted-foreground">
          Senior: ₹{salary.senior}
        </span>
      ) : null}
    </div>
  )
}

function TreeNode({ node, depth = 0, searchTerm = '', path = '0', matchSet = null }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const hasChildren = node.children && node.children.length > 0
  const cfg = TYPE_CONFIG[node.type] || TYPE_CONFIG.note
  const nodeColor = node.color || cfg.accent

  if (searchTerm && matchSet && !matchSet.has(path)) {
    return null
  }

  const isExpanded = searchTerm && matchSet ? true : expanded

  return (
    <div style={{ marginLeft: depth > 0 ? (depth > 2 ? 12 : 16) : 0 }}>
      <div
        role={hasChildren ? 'button' : undefined}
        tabIndex={hasChildren ? 0 : undefined}
        onClick={() => hasChildren && setExpanded(!expanded)}
        onKeyDown={(e) => {
          if (hasChildren && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            setExpanded(!expanded)
          }
        }}
        className={`relative mb-1.5 flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors ${
          isExpanded && hasChildren
            ? 'border-foreground/20 bg-surface'
            : 'border-border bg-surface/60 hover:border-foreground/20 hover:bg-surface'
        } ${hasChildren ? 'cursor-pointer' : 'cursor-default'}`}
      >
        {hasChildren ? (
          <span
            className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded text-[10px] transition-transform"
            style={{
              color: nodeColor,
              backgroundColor: `${nodeColor}18`,
              transform: `rotate(${isExpanded ? 90 : 0}deg)`,
            }}
          >
            ▸
          </span>
        ) : (
          <span
            className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-[8px]"
            style={{ color: nodeColor }}
          >
            ●
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`leading-snug text-foreground ${
                depth === 0 ? 'text-body font-medium' : depth === 1 ? 'text-body-sm font-medium' : 'text-caption font-medium'
              }`}
            >
              {node.label}
            </span>
            <span
              className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em]"
              style={{
                borderColor: `${cfg.accent}40`,
                color: cfg.accent,
                backgroundColor: `${cfg.accent}14`,
              }}
            >
              {cfg.badge}
            </span>
          </div>

          {(node.duration || node.exam) ? (
            <div className="mt-1 flex flex-wrap gap-2">
              {node.duration ? (
                <span className="font-mono text-micro text-muted-foreground">{node.duration}</span>
              ) : null}
              {node.exam ? (
                <span className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-micro text-foreground">
                  {node.exam}
                </span>
              ) : null}
            </div>
          ) : null}

          {node.colleges && node.colleges.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {node.colleges.slice(0, 5).map((c, i) => (
                <span
                  key={i}
                  className="rounded border border-border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                >
                  {c}
                </span>
              ))}
              {node.colleges.length > 5 ? (
                <span className="px-1 text-[11px] text-muted-foreground">
                  +{node.colleges.length - 5} more
                </span>
              ) : null}
            </div>
          ) : null}

          {node.note ? (
            <p className="mt-1 text-caption text-muted-foreground">{node.note}</p>
          ) : null}

          <SalaryBadge salary={node.salary} />
        </div>

        {hasChildren ? (
          <span className="shrink-0 rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-micro tabular-nums text-muted-foreground">
            {node.children.length}
          </span>
        ) : null}
      </div>

      {isExpanded && hasChildren ? (
        <div className="ml-2 border-l border-border pl-1.5">
          {node.children.map((child, i) => {
            const childPath = `${path}-${i}`
            return (
              <TreeNode
                key={`${childPath}-${child.label?.slice(0, 20)}`}
                node={child}
                depth={depth + 1}
                searchTerm={searchTerm}
                path={childPath}
                matchSet={matchSet}
              />
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export default function EducationPathways() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const treeData = PATHWAYS

  const matchSet = useMemo(() => {
    if (!search) return null
    return buildMatchSet(treeData, search)
  }, [treeData, search])

  const totalPaths = useMemo(() => {
    let count = 0
    const countNodes = (nodes) => {
      nodes.forEach((n) => {
        count++
        if (n.children) countNodes(n.children)
      })
    }
    countNodes(treeData)
    return count
  }, [treeData])

  const noResults = search && matchSet && matchSet.size === 0

  return (
    <section className="my-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            Education Pathway Explorer
          </h2>
          <p className="mt-1 text-body-sm text-muted-foreground">
            Complete career & education roadmap for Indian students · {totalPaths}+ paths covered
          </p>
        </div>
        <span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-micro text-muted-foreground">
          10th → PhD → Career
        </span>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="text"
          placeholder="Search any career, exam, college, stream…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-1.5">
          {['MBBS', 'B.Tech', 'CA', 'UPSC', 'MBA', 'ITI', 'Law'].map((chip) => {
            const active = searchInput === chip
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setSearchInput(active ? '' : chip)}
                className={`rounded-full border px-3 py-1 text-caption font-medium transition-colors ${
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-surface text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                }`}
              >
                {chip}
              </button>
            )
          })}
        </div>
      </div>

      <div className="max-h-[700px] overflow-y-auto rounded-2xl border border-border bg-stage/60 p-3 sm:p-4">
        {noResults ? (
          <div className="py-12 text-center">
            <p className="text-body font-medium text-foreground">
              No paths found for &ldquo;{search}&rdquo;
            </p>
            <p className="mt-1 text-body-sm text-muted-foreground">
              Try keywords like &ldquo;Engineering&rdquo;, &ldquo;Doctor&rdquo;, &ldquo;Commerce&rdquo;, or &ldquo;Teaching&rdquo;.
            </p>
          </div>
        ) : (
          treeData.map((root, i) => (
            <TreeNode
              key={`root-${i}-${root.label}`}
              node={root}
              depth={0}
              searchTerm={search}
              path={`${i}`}
              matchSet={matchSet}
            />
          ))
        )}
      </div>

      <p className="mt-2.5 text-center font-mono text-micro text-muted-foreground">
        Select any node to expand · Salary ranges are approximate across Indian metros
      </p>
    </section>
  )
}
