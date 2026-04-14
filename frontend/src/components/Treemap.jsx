import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

function Treemap({ layers }) {
  const ref = useRef()
  const tooltipRef = useRef()

  useEffect(() => {
    if (!layers || !layers.length) return

    // Set dimensions based on container
    const width = 600
    const height = 350

    const data = {
      name: 'root',
      children: layers.map((l, i) => ({
        name: `Layer ${i + 1}`,
        value: l.size || 1, // Ensure it's never 0 for visualization
        fullName: l.createdBy,
        sizeMB: (l.size / 1024 / 1024).toFixed(2)
      }))
    }

    const root = d3.hierarchy(data).sum(d => d.value)
    d3.treemap().size([width, height]).padding(2)(root)

    const svg = d3.select(ref.current)
      .attr('width', width)
      .attr('height', height)
      .style('border-radius', '8px')
      .style('overflow', 'hidden')

    svg.selectAll('*').remove()

    // Create a color scale
    const color = d3.scaleOrdinal()
      .range(['#22d3ee', '#818cf8', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'])

    const nodes = svg.selectAll('g')
      .data(root.leaves())
      .enter()
      .append('g')
      .attr('transform', d => `translate(${d.x0},${d.y0})`)

    // Background rectangles
    nodes.append('rect')
      .attr('width', d => d.x1 - d.x0)
      .attr('height', d => d.y1 - d.y0)
      .attr('fill', (d, i) => color(i))
      .attr('rx', 4)
      .style('opacity', 0.8)
      .style('transition', 'all 0.2s')
      .on('mouseover', function(event, d) {
        d3.select(this).style('opacity', 1).style('filter', 'brightness(1.2)')
        
        const tooltip = d3.select('#treemap-tooltip')
        tooltip.style('opacity', 1)
          .html(`
            <strong>Layer ${d.data.name}</strong><br/>
            Size: ${d.data.sizeMB} MB<br/>
            <span style="font-size: 0.6rem; color: #94a3b8">${d.data.fullName.substring(0, 50)}...</span>
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 20) + 'px')
      })
      .on('mousemove', function(event) {
        d3.select('#treemap-tooltip')
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 20) + 'px')
      })
      .on('mouseout', function() {
        d3.select(this).style('opacity', 0.8).style('filter', 'none')
        d3.select('#treemap-tooltip').style('opacity', 0)
      })

    // Labels
    nodes.append('text')
      .attr('x', 5)
      .attr('y', 15)
      .text(d => d.data.sizeMB > 0.1 ? `${d.data.sizeMB}MB` : '')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('fill', 'white')
      .style('pointer-events', 'none')

  }, [layers])

  return (
    <div style={{ position: 'relative' }}>
      <svg ref={ref}></svg>
      <div 
        id="treemap-tooltip" 
        className="treemap-tooltip" 
        style={{ opacity: 0, zIndex: 100 }}
      ></div>
    </div>
  )
}

export default Treemap