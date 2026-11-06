import { initBotId } from 'botid/client/core';

initBotId({ protect: ['/api/chat', '/api/account/login'].map(path => ({ path, method: 'POST' as const, advancedOptions: { checkLevel: 'basic' as const } })) });
