const margin = {top: 60, bottom: 140, left: 70, right: 40};
const width = 1500 - margin.left - margin.right;
const height = 750 - margin.top - margin.bottom;

const svg = d3.select('#chart')
              .append("svg")
              .attr('width', width + margin.left + margin.right)
              .attr('height', height + margin.top + margin.bottom)
              .style('background-color', 'white')
              .append('g')
              .attr('transform', `translate(${margin.left}, ${margin.top})`);

const tooltip = d3.select('#tooltip')              

fetch('https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json')
.then(res => res.json())
.then(data => {
   const dataset = data;
   const base = dataset.baseTemperature;
   const monthly = dataset.monthlyVariance.map(d => ({
      year: d.year,
      month: d.month,
      variance: d.variance,
      temp: base + d.variance,
   }))
// xScale
const years = Array.from(new Set(monthly.map(data => data.year))).sort((a, b) => a - b)
const xScale = d3.scaleBand()
   .domain(years)
   .range([0, width])
   .padding(0)

// yScale
const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const monthsName = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const yScale = d3.scaleBand()
  .domain(months)
  .range([0, height])
  .padding(0)

// color scale
const temps = monthly.map(d => d.temp)
const minT = d3.min(temps);
const maxT = d3.max(temps);
const colorScale = d3.scaleThreshold()
  .domain(d3.range(minT, maxT, (maxT - minT) / 11))
  .range(d3.schemeRdYlBu[11].slice().reverse());   




// svg 
 svg.selectAll('rect')
    .data(monthly)
    .enter()
    .append('rect')
    .attr('x', d => xScale(d.year))
    .attr('y', d => yScale(d.month))
    .attr('width', xScale.bandwidth())
    .attr('height', yScale.bandwidth())
    .attr('fill', d => colorScale(d.temp))
    .attr('class', 'cell')
    .attr('data-month', d => d.month - 1)
    .attr('data-year', d => d.year)
    .attr('data-temp', d => d.temp)
    .on('mouseover', (event, d) => {
      tooltip.transition().style('opacity', 1)
      tooltip.html(
         `
         <p>${d.year} - ${monthsName[d.month - 1]}</p>
         <p>${d.temp.toFixed(2)}°C</p>
         <p>${d.variance.toFixed(2)}°C</p>
         `
      )
      .style('left', event.pageX + 10 + 'px')
      .style('top', event.pageY + 28 + 'px')
      .attr('data-year', d.year)
    })
    .on('mouseout', () => {
      tooltip.transition().style('opacity', 0)
    })

// x-axis
const xAxis = d3.axisBottom(xScale)
  .tickValues(years.filter((y) => {
   const step = 10
   return (y - years[0]) % step === 7
  }))
  svg.append('g')
     .attr('transform', `translate(0, ${height})`)
     .call(xAxis)   
     .attr('id', 'x-axis') 

//y - axis
const yAxis =d3.axisLeft(yScale)
  .tickFormat(m => monthsName[m - 1])

svg.append('g')
   .attr('transform', `translate(${margin}, 0)`)
   .call(yAxis)
   .attr('id', 'y-axis')

// legend 
const legendWidth = 400;
const legend = svg.append('g')
   .attr('id', 'legend')
   .attr('transform', `translate(${0}, ${height + 50})`);

const thresholds = colorScale.thresholds ? colorScale.thresholds() : colorScale.domain()
const legendData = colorScale.range();
console.log(legendData)

const lbw = legendWidth / legendData.length;
legend.selectAll('rect')
      .data(legendData)
      .enter()
      .append('rect')
      .attr('x', (d, i) => i * lbw)
      .attr('y', 0)
      .attr('width', lbw)
      .attr('height', 21)
      .attr('fill', d => d)

      const legendScale = d3.scaleLinear().domain([minT, maxT]).range([0, legendWidth]);
      const legendAxis = d3.axisBottom(legendScale)
        .tickValues([minT].concat(thresholds).concat([maxT]))
        .tickFormat(d => d.toFixed(1));
  
      legend.append('g')
        .attr('transform', `translate(0, 21)`)
        .call(legendAxis)
        

  


   

})
.catch(err => console.log(err))
   

   


