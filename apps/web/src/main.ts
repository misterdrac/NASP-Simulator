import { startApp } from './app/controller.ts';
import { mountPreferences } from './app/preferences.ts';
import { createBrowserStore } from './storage/browser-store.ts';

mountPreferences();
void startApp(createBrowserStore());
