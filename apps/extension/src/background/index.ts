import { registerBackgroundCoordinator } from './coordinator';
import { configureSidePanelBehavior } from './sidepanel';
import { registerTabLifecycleListeners } from './tab-manager';

void configureSidePanelBehavior();
registerTabLifecycleListeners();
registerBackgroundCoordinator();
