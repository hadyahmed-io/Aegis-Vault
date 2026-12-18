import { BrowserContext, Page } from 'playwright';

export class EmergencyStopController {
  private isStopped: boolean = false;
  private activePage: Page | null = null;
  private activeContext: BrowserContext | null = null;

  public registerActiveBrowser(page: Page | null, context: BrowserContext | null) {
    this.activePage = page;
    this.activeContext = context;
  }

  public isEmergencyStopRequested(): boolean {
    return this.isStopped;
  }

  public async triggerEmergencyStop(): Promise<void> {
    this.isStopped = true;
    
    try {
      if (this.activePage) {
        await this.activePage.close().catch(() => {});
      }
      if (this.activeContext) {
        await this.activeContext.close().catch(() => {});
      }
    } catch (err) {
      console.error('Error closing browser during Emergency Stop:', err);
    } finally {
      this.activePage = null;
      this.activeContext = null;
    }
  }

  public reset(): void {
    this.isStopped = false;
    this.activePage = null;
    this.activeContext = null;
  }
}

export const emergencyStop = new EmergencyStopController();
