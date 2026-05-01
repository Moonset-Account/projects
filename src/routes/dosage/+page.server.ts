import type { PageServerLoad } from './$types';
import { dataService } from '$lib/data-service';

export const load: PageServerLoad = async () => {
	const dosages = dataService.calculateDosages();
	const feedInventory = dataService.getFeedInventory();
	const feedAlerts = dataService.getFeedAlerts();
	const medications = dataService.getActiveMedications();

	const criticalAlerts = feedAlerts.filter((a) => a.status === 'critical');
	const warningAlerts = feedAlerts.filter((a) => a.status === 'warning');

	return {
		dosages,
		feedInventory,
		feedAlerts,
		medications,
		alerts: {
			critical: criticalAlerts.length,
			warning: warningAlerts.length
		}
	};
};
