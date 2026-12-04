import * as m from '#lib/paraglide/messages.js';
import ArrowDownloadRegular from 'fluentui-icons-svelte/ArrowDownloadRegular.svelte';
import ArrowTrendingRegular from 'fluentui-icons-svelte/ArrowTrendingRegular.svelte';
import CalculatorRegular from 'fluentui-icons-svelte/CalculatorRegular.svelte';
import DocumentRegular from 'fluentui-icons-svelte/DocumentRegular.svelte';
import MoneyRegular from 'fluentui-icons-svelte/MoneyRegular.svelte';
import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
import WalletRegular from 'fluentui-icons-svelte/WalletRegular.svelte';

export const metrics = [
	{
		label: m.gross_income,
		value: 246786.92,
		money: true,
		icon: ArrowTrendingRegular,
		tone: 'success'
	},
	{
		label: m.operating_expenses,
		value: 317352.16,
		money: true,
		icon: ArrowDownloadRegular,
		tone: 'success'
	},
	{ label: m.total_taxes, value: 34678.69, money: true, icon: CalculatorRegular, tone: 'neutral' },
	{ label: m.active_customers, value: 45, money: false, icon: PersonRegular, tone: 'caution' },
	{ label: m.payroll, value: 97623, money: true, icon: MoneyRegular, tone: 'success' },
	{ label: m.quotes, value: 8, money: false, icon: DocumentRegular, tone: 'attention' }
] as const;

export const transactions = [
	{ label: m.balance, value: 84326.62, progress: 75, icon: WalletRegular, tone: 'success' },
	{ label: m.incoming, value: 84326.62, progress: 75, icon: ArrowDownloadRegular, tone: 'success' },
	{
		label: m.pending_incoming,
		value: 84326.62,
		progress: 58,
		icon: ArrowDownloadRegular,
		tone: 'caution'
	}
] as const;

export const orderStatuses = {
	cancelled: { label: m.cancelled, color: 'critical' },
	pending: { label: m.pending, color: 'warning' },
	completed: { label: m.completed, color: 'success' }
} as const;

export const orders = [
	{
		id: 'OV-001',
		client: 'OverVisuals SRL',
		date: '2023-07-04',
		assignees: ['John Doe', 'María Estevez', 'Laura Santos'],
		amount: 84326.62,
		status: 'cancelled'
	},
	{
		id: 'OV-002',
		client: 'Comercial Duarte',
		date: '2023-07-05',
		assignees: ['Laura Santos', 'Ana Pérez'],
		amount: 36520.5,
		status: 'pending'
	},
	{
		id: 'OV-003',
		client: 'Distribuidora del Caribe',
		date: '2023-07-06',
		assignees: ['María Estevez', 'John Doe'],
		amount: 71904.8,
		status: 'completed'
	},
	{
		id: 'OV-004',
		client: 'OverVisuals SRL',
		date: '2023-07-07',
		assignees: ['Ana Pérez', 'Laura Santos'],
		amount: 18375,
		status: 'completed'
	}
] as const satisfies ReadonlyArray<{
	id: string;
	client: string;
	date: string;
	assignees: readonly string[];
	amount: number;
	status: keyof typeof orderStatuses;
}>;

export const sales = [
	{ label: m.completed, value: 20 },
	{ label: m.pending, value: 12 },
	{ label: m.processing, value: 9 },
	{ label: m.cancelled, value: 5 }
] as const;

export const incomeTrends = [
	{
		label: m.current_period,
		total: 8256,
		data: [1, 4, 5, 7.5, 7, 5.2, 4.5, 8.4, 6.4, 9, 8.8, 11.7, 12.1, 13.4]
	},
	{
		label: m.previous_period,
		total: 5382,
		data: [1, 3.3, 2.4, 2.8, 6.2, 6.1, 3.7, 4.7, 7.6, 8, 4.5, 6, 5.9, 9.3]
	},
	{
		label: m.forecast,
		total: 2582,
		data: [1, 2, 1.4, 1.5, 2.3, 2.4, 1.2, 1.1, 2.9, 3.9, 2.6, 1.7, 3.6, 3.8]
	}
] as const;

export const orderTrends = [
	{
		label: m.completed,
		total: 48,
		data: [1, 4.1, 4.9, 7.6, 7.2, 5.5, 4.8, 8.6, 6.6, 8.9, 9.3, 11.6, 11.8, 13.3]
	},
	{
		label: m.pending,
		total: 31,
		data: [1, 3.1, 2.4, 2.9, 6.4, 6.2, 3.8, 4.5, 7.4, 8.1, 4.6, 6.1, 6.0, 9.6]
	},
	{
		label: m.cancelled,
		total: 12,
		data: [1, 2.1, 1.4, 1.7, 2.4, 2.6, 1.1, 1.2, 3.1, 3.8, 2.6, 1.9, 3.7, 4.1]
	}
] as const;

export function formatNumber(value: number, money: boolean) {
	return new Intl.NumberFormat('es-DO', { minimumFractionDigits: money ? 2 : 0 }).format(value);
}

export function formatOrderDate(date: string, locale: string) {
	return new Intl.DateTimeFormat(locale === 'es' ? 'es-DO' : 'en-US', {
		dateStyle: 'short',
		timeZone: 'UTC'
	}).format(new Date(date));
}
