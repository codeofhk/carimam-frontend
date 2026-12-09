<script>
    import { onMount } from 'svelte';
    
    let canvas;
    let chart;

    onMount(async () => {
        // Using a simple canvas-based chart (or you can use Chart.js)
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const scope1Data = [450, 430, 410, 400, 390, 380];
        const scope2Data = [800, 780, 750, 720, 700, 680];
        const scope3Data = [950, 920, 900, 880, 860, 840];
        
        const ctx = canvas.getContext('2d');
        
        // Simple chart rendering (in production, use Chart.js or D3)
        function drawChart() {
            const width = canvas.width;
            const height = canvas.height;
            const padding = { top: 20, right: 20, bottom: 40, left: 60 };
            const chartWidth = width - padding.left - padding.right;
            const chartHeight = height - padding.top - padding.bottom;
            
            ctx.clearRect(0, 0, width, height);
            
            // Draw grid
            ctx.strokeStyle = '#e5e7eb';
            ctx.lineWidth = 1;
            for (let i = 0; i < 5; i++) {
                const y = padding.top + (chartHeight / 4) * i;
                ctx.beginPath();
                ctx.moveTo(padding.left, y);
                ctx.lineTo(width - padding.right, y);
                ctx.stroke();
            }
            
            // Draw lines
            const datasets = [
                { data: scope1Data, color: '#3b82f6', label: 'Scope 1' },
                { data: scope2Data, color: '#f59e0b', label: 'Scope 2' },
                { data: scope3Data, color: '#8b5cf6', label: 'Scope 3' }
            ];
            
            const maxValue = Math.max(...scope1Data, ...scope2Data, ...scope3Data);
            
            datasets.forEach(dataset => {
                ctx.strokeStyle = dataset.color;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                
                dataset.data.forEach((value, index) => {
                    const x = padding.left + (chartWidth / (labels.length - 1)) * index;
                    const y = padding.top + chartHeight - (value / maxValue) * chartHeight;
                    
                    if (index === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                
                ctx.stroke();
                
                // Draw dots
                dataset.data.forEach((value, index) => {
                    const x = padding.left + (chartWidth / (labels.length - 1)) * index;
                    const y = padding.top + chartHeight - (value / maxValue) * chartHeight;
                    
                    ctx.fillStyle = dataset.color;
                    ctx.beginPath();
                    ctx.arc(x, y, 4, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
            
            // Draw labels
            ctx.fillStyle = '#6b7280';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            labels.forEach((label, index) => {
                const x = padding.left + (chartWidth / (labels.length - 1)) * index;
                const y = height - padding.bottom + 20;
                ctx.fillText(label, x, y);
            });
        }
        
        drawChart();
    });
</script>

<div class="chart-container">
    <canvas bind:this={canvas} width="600" height="250"></canvas>
    <div class="legend">
        <span class="legend-item"><span class="dot" style="background:#3b82f6"></span> Scope 1</span>
        <span class="legend-item"><span class="dot" style="background:#f59e0b"></span> Scope 2</span>
        <span class="legend-item"><span class="dot" style="background:#8b5cf6"></span> Scope 3</span>
    </div>
</div>

<style>
    .chart-container {
        position: relative;
        height: 300px;
    }
    canvas {
        width: 100%;
        height: 100%;
    }
    .legend {
        display: flex;
        justify-content: center;
        gap: 1.5rem;
        margin-top: 1rem;
    }
    .legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        color: #6b7280;
    }
    .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
    }

    @media (max-width: 640px) {
        .chart-container {
            height: auto;
            max-width: 100%;
        }

        canvas {
            display: block;
            height: 210px;
            max-width: 100%;
        }

        .legend {
            flex-wrap: wrap;
            gap: 0.625rem 1rem;
            margin-top: 0.75rem;
        }

        .legend-item {
            font-size: 0.8125rem;
        }
    }
</style>