import { BasePlugin } from './BasePlugin';
import { GenericWebPlugin } from './GenericWebPlugin';
import { GithubPlugin } from './GithubPlugin';
import { DiscordPlugin } from './DiscordPlugin';
import { GooglePlugin } from './GooglePlugin';
import { SteamPlugin } from './SteamPlugin';
import { EpicGamesPlugin } from './EpicGamesPlugin';
import { MicrosoftPlugin } from './MicrosoftPlugin';
import { UniversalServicePlugin } from './UniversalServicePlugin';
import { ServiceType, SERVICE_CATALOG } from '../../../renderer/types';

export class PluginRegistry {
  private plugins: Map<ServiceType, BasePlugin> = new Map();
  private genericPlugin: GenericWebPlugin;

  constructor() {
    this.genericPlugin = new GenericWebPlugin();

    // Register primary bespoke plugins
    this.registerPlugin(new GooglePlugin());
    this.registerPlugin(new GithubPlugin());
    this.registerPlugin(new DiscordPlugin());
    this.registerPlugin(new SteamPlugin());
    this.registerPlugin(new EpicGamesPlugin());
    this.registerPlugin(new MicrosoftPlugin());

    // Register dedicated UniversalServicePlugin instances for all other catalog services
    for (const item of SERVICE_CATALOG) {
      if (!this.plugins.has(item.id) && item.id !== 'generic') {
        this.registerPlugin(new UniversalServicePlugin(item.id));
      }
    }
  }

  public registerPlugin(plugin: BasePlugin): void {
    this.plugins.set(plugin.service, plugin);
  }

  public getPlugin(service: ServiceType): BasePlugin {
    return this.plugins.get(service) || this.genericPlugin;
  }
}

export const pluginRegistry = new PluginRegistry();
