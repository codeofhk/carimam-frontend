<script lang="ts">
  import { onMount } from 'svelte';

  const kpis = [
    { name: 'Total Products', value: '142', change: '+12%', color: 'bg-blue-500' },
    { name: 'Carbon (tCO2e)', value: '8,450', change: '-5%', color: 'bg-green-500' },
    { name: 'Water (m³)', value: '1,240', change: '+2%', color: 'bg-cyan-500' },
    { name: 'Compliance %', value: '98.5%', change: '+0.5%', color: 'bg-purple-500' }
  ];

  const recentActivity = [
    { user: 'John Doe', action: 'Created LCA Project', target: 'Product A', time: '2h ago' },
    { user: 'Jane Smith', action: 'Updated Passport', target: 'Product B', time: '5h ago' },
    { user: 'System', action: 'Certificate Expiry', target: 'Supplier X', time: '1d ago' }
  ];
</script>

<div class="space-y-6">
  <div>
    <h2 class="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Sustainability metrics and KPIs</p>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {#each kpis as kpi}
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.name}</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{kpi.value}</p>
          </div>
          <div class="w-3 h-3 rounded-full {kpi.color}"></div>
        </div>
        <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">{kpi.change} from last month</p>
      </div>
    {/each}
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Emission Trends</h3>
      <div class="mt-6 h-72 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg border border-dashed border-gray-300 dark:border-gray-600">
        <p class="text-gray-400">Chart.js Line Chart</p>
      </div>
    </div>
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
      <ul class="mt-6 space-y-4">
        {#each recentActivity as activity}
          <li class="flex space-x-3">
            <div class="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium">{activity.user[0]}</div>
            <div>
              <p class="text-sm text-gray-900 dark:text-white"><span class="font-medium">{activity.user}</span> {activity.action}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">{activity.target}</p>
              <p class="text-xs text-gray-400 mt-1">{activity.time}</p>
            </div>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</div>