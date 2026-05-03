<script lang="ts">
	import type { TemperaturePoint } from '@prisma/client';
	import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
	
	export let points: TemperaturePoint[];
	export let height: number = 250;
	
	$: chartData = points
		.slice()
		.sort((a, b) => a.timeMinutes - b.timeMinutes)
		.map((p) => ({
			time: p.timeMinutes,
			temperature: p.temperature,
			label: p.description || `${p.timeMinutes}分钟`
		}));
</script>

<div class="card">
	<div class="card-header">
		<h3 class="text-lg font-semibold text-gray-900">温度曲线</h3>
	</div>
	<div class="card-body">
		<div style="height: {height}px">
			<ResponsiveContainer width="100%" height="100%">
				<LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
					<CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
					<XAxis
						dataKey="time"
						label={{ value: '时间 (分钟)', position: 'bottom', offset: 0 }}
						tick={{ fontSize: 12 }}
					/>
					<YAxis
						dataKey="temperature"
						label={{ value: '温度 (°C)', angle: -90, position: 'insideLeft' }}
						tick={{ fontSize: 12 }}
					/>
					<Tooltip
						contentStyle={{
							backgroundColor: '#FFFBEB',
							border: '1px solid #FDE68A',
							borderRadius: '8px'
						}}
						formatter={(value: number) => [`${value}°C`, '温度']}
						labelFormatter={(value: number) => `${value} 分钟`}
					/>
					<Line
						type="monotone"
						dataKey="temperature"
						stroke="#D97706"
						strokeWidth={2}
						dot={{ fill: '#D97706', r: 4 }}
						activeDot={{ r: 6, fill: '#B45309' }}
					/>
				</LineChart>
			</ResponsiveContainer>
		</div>
		
		<!-- Table View -->
		<div class="mt-6">
			<h4 class="text-sm font-medium text-gray-700 mb-2">详细数据</h4>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="bg-amber-50">
							<th class="px-4 py-2 text-left font-medium text-gray-700">阶段</th>
							<th class="px-4 py-2 text-left font-medium text-gray-700">时间</th>
							<th class="px-4 py-2 text-left font-medium text-gray-700">温度</th>
							<th class="px-4 py-2 text-left font-medium text-gray-700">描述</th>
						</tr>
					</thead>
					<tbody>
						{#each chartData as (point, index)}
							<tr class="border-b border-gray-100 hover:bg-gray-50">
								<td class="px-4 py-2">
									<span class="badge badge-primary">第 {index + 1} 阶段</span>
								</td>
								<td class="px-4 py-2">{point.time} 分钟</td>
								<td class="px-4 py-2">
									<span class="font-medium text-orange-600">{point.temperature}°C</span>
								</td>
								<td class="px-4 py-2 text-gray-600">{point.label}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>
