import { render } from 'preact';
import { lectureAt } from '@nasp/study-core/v21/lecture-guide.mjs';
import { practiceAt } from '@nasp/study-core/v21/practice.mjs';
import { mountSeason } from './app/season.ts';
import { mountPreferences } from './app/preferences.ts';
import type { View } from './app/types.ts';
import { createBrowserStore } from './storage/browser-store.ts';
import { App, boot, routeForHash } from './ui/app.tsx';
import { app, navigate, openPractice, openView } from './ui/store.ts';

mountPreferences();
mountSeason();
await boot(createBrowserStore());
render(<App />, document.querySelector('#screen')!);

const startingView = routeForHash();
const startingPractice = practiceAt(location.hash);
if (startingPractice) openPractice(startingPractice);
else if (startingView && app.state.view !== startingView) openView(startingView as View);
else navigate();
if (startingView === 'lectures' && lectureAt(location.hash))
  document.querySelector('#screen')!.querySelector(location.hash)?.scrollIntoView();
