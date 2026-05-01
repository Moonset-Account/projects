<script lang="ts">
	import type { ProfitCalculation } from '$lib/types';

	export let costPrice: number;
	export let sellingPrice: number;
	export let platformFeeRate: number = 5;
	export let shippingFee: number = 6;
	export let otherFees: number = 2;

	$: platformFee = (sellingPrice * platformFeeRate) / 100;
	$: grossProfit = sellingPrice - costPrice;
	$: grossProfitMargin = costPrice > 0 ? (grossProfit / costPrice) * 100 : 0;
	$: totalFees = platformFee + shippingFee + otherFees;
	$: netProfit = grossProfit - totalFees;
	$: netProfitMargin = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;

	$: profitCalculation: ProfitCalculation = {
		costPrice,
		sellingPrice,
		platformFee,
		shippingFee,
		otherFees,
		grossProfit,
		grossProfitMargin,
		netProfit,
		netProfitMargin
	};
</script>

<div class="profit-calculator">
	<div class="calculator-header">
		<h3>💰 利润试算</h3>
	</div>

	<div class="calculator-body">
		<div class="input-section">
			<div class="input-group">
				<label>成本价</label>
				<div class="input-wrapper">
					<span class="prefix">¥</span>
					<input
						type="number"
						bind:value={costPrice}
						step="0.01"
						min="0"
					/>
				</div>
			</div>

			<div class="input-group">
				<label>售价</label>
				<div class="input-wrapper">
					<span class="prefix">¥</span>
					<input
						type="number"
						bind:value={sellingPrice}
						step="0.01"
						min="0"
					/>
				</div>
			</div>

			<div class="input-group">
				<label>平台费率</label>
				<div class="input-wrapper">
					<input
						type="number"
						bind:value={platformFeeRate}
						step="0.1"
						min="0"
						max="100"
					/>
					<span class="suffix">%</span>
				</div>
			</div>

			<div class="input-group">
				<label>运费</label>
				<div class="input-wrapper">
					<span class="prefix">¥</span>
					<input
						type="number"
						bind:value={shippingFee}
						step="0.01"
						min="0"
					/>
				</div>
			</div>

			<div class="input-group">
				<label>其他费用</label>
				<div class="input-wrapper">
					<span class="prefix">¥</span>
					<input
						type="number"
						bind:value={otherFees}
						step="0.01"
						min="0"
					/>
				</div>
			</div>
		</div>

		<div class="result-section">
			<div class="result-row">
				<span class="label">毛利</span>
				<span class="value" class:positive={grossProfit >= 0} class:negative={grossProfit < 0}>
					¥{grossProfit.toFixed(2)}
				</span>
			</div>

			<div class="result-row">
				<span class="label">毛利率</span>
				<span class="value" class:positive={grossProfitMargin >= 30} class:warning={grossProfitMargin >= 15 && grossProfitMargin < 30} class:negative={grossProfitMargin < 15}>
					{grossProfitMargin.toFixed(1)}%
				</span>
			</div>

			<div class="fee-breakdown">
				<div class="fee-title">费用明细</div>
				<div class="fee-item">
					<span>平台佣金</span>
					<span>¥{platformFee.toFixed(2)}</span>
				</div>
				<div class="fee-item">
					<span>运费</span>
					<span>¥{shippingFee.toFixed(2)}</span>
				</div>
				<div class="fee-item">
					<span>其他费用</span>
					<span>¥{otherFees.toFixed(2)}</span>
				</div>
				<div class="fee-item total">
					<span>总费用</span>
					<span>¥{totalFees.toFixed(2)}</span>
				</div>
			</div>

			<div class="net-result">
				<div class="net-label">净利润</div>
				<div class="net-value" class:positive={netProfit >= 0} class:negative={netProfit < 0}>
					¥{netProfit.toFixed(2)}
				</div>
				<div class="net-margin" class:positive={netProfitMargin >= 20} class:warning={netProfitMargin >= 10 && netProfitMargin < 20} class:negative={netProfitMargin < 10}>
					净利率 {netProfitMargin.toFixed(1)}%
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.profit-calculator {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
	}

	.calculator-header {
		padding: 1rem 1.25rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.calculator-header h3 {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}

	.calculator-body {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 1.25rem;
	}

	@media (min-width: 768px) {
		.calculator-body {
			flex-direction: row;
		}
	}

	.input-section {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		flex: 1;
	}

	.input-group {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.input-group label {
		font-size: 0.85rem;
		color: #666;
		font-weight: 500;
	}

	.input-wrapper {
		display: flex;
		align-items: center;
		position: relative;
	}

	.input-wrapper .prefix,
	.input-wrapper .suffix {
		position: absolute;
		color: #999;
		font-size: 0.9rem;
	}

	.input-wrapper .prefix {
		left: 0.75rem;
	}

	.input-wrapper .suffix {
		right: 0.75rem;
	}

	.input-wrapper input {
		width: 100%;
		padding: 0.625rem 0.75rem;
		padding-left: 1.5rem;
		border: 1px solid #ddd;
		border-radius: 8px;
		font-size: 0.95rem;
		transition: border-color 0.2s ease;
	}

	.input-wrapper input:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	.result-section {
		flex: 1;
		padding: 1rem;
		background: #fafafa;
		border-radius: 8px;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.result-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.result-row .label {
		font-size: 0.9rem;
		color: #666;
	}

	.result-row .value {
		font-size: 1.1rem;
		font-weight: 600;
	}

	.value.positive {
		color: #43a047;
	}

	.value.negative {
		color: #e53935;
	}

	.value.warning {
		color: #f57c00;
	}

	.fee-breakdown {
		background: white;
		border-radius: 6px;
		padding: 0.75rem;
		border: 1px solid #eee;
	}

	.fee-title {
		font-size: 0.85rem;
		font-weight: 600;
		color: #333;
		margin-bottom: 0.5rem;
	}

	.fee-item {
		display: flex;
		justify-content: space-between;
		padding: 0.25rem 0;
		font-size: 0.85rem;
		color: #666;
	}

	.fee-item.total {
		margin-top: 0.375rem;
		padding-top: 0.375rem;
		border-top: 1px solid #eee;
		font-weight: 600;
		color: #333;
	}

	.net-result {
		text-align: center;
		padding: 1rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		border-radius: 8px;
		color: white;
	}

	.net-label {
		font-size: 0.85rem;
		opacity: 0.9;
	}

	.net-value {
		font-size: 1.75rem;
		font-weight: 700;
		margin: 0.25rem 0;
	}

	.net-margin {
		font-size: 0.8rem;
		opacity: 0.9;
		background: rgba(255, 255, 255, 0.2);
		padding: 0.25rem 0.75rem;
		border-radius: 12px;
		display: inline-block;
	}
</style>
