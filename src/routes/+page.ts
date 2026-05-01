import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	return {
		title: 'ISBN扫码比价 - 二手书店比价助手'
	};
};
