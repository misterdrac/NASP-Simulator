import { startApp } from './app/controller.ts';
import { createBrowserStore } from './storage/browser-store.ts';

void startApp(createBrowserStore());
