import { initBotId } from 'botid/client/core';

initBotId({ protect: ['/api/chat', '/api/account/login', '/api/shared-chats', '/api/roast/app-store', '/api/roast/paywall', '/api/roast/hook'].map(path => ({ path, method: 'POST' as const, advancedOptions: { checkLevel: 'basic' as const } })) });
