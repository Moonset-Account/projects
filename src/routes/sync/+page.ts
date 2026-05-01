import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	return {
		title: '库存与调价历史 - 二手书店比价助手'
	};
};
